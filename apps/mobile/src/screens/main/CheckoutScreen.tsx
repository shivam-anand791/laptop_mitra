import { useState, useEffect, useRef, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ShieldCheck,
  CheckCircle,
  WarningCircle,
  Tag,
  CreditCard,
  MapPin,
  Plus,
  Info,
  Sparkle,
  XCircle,
  LockSimple,
  Receipt,
  Clock,
} from 'phosphor-react-native';
import {
  useCart,
  useCreateOrder,
  useValidateDiscount,
  usePreviewCoupon,
  useAddresses,
  useVerifyPincode,
  useCreateRazorpayOrder,
  useVerifyRazorpayPayment,
  useCreateRazorpaySubscription,
  useVerifyRentalSubscription,
  useProfile,
} from '../../hooks/useApi';
import { Address, PincodeVerificationResult } from '@laptopmitra/types';
import { MainStackNavigationProp } from '../../navigation/types';
import { useAuth } from '../../providers/AuthProvider';
import { isAuthGuard401 } from '@laptopmitra/api-client';
import RazorpayCheckoutModal, { RazorpayCheckoutData } from '../../components/RazorpayCheckoutModal';
import { isExpoGo } from '../../utils/capabilities';
import {
  MobileCheckoutAttempt,
  PAYMENT_CONFIRMING_MESSAGE,
  buildMobileCheckoutSignature,
  formatPaymentStartError,
  isOrderStillPayable,
  resolveMobileCheckoutAttempt,
  rotateMobileCheckoutAttempt,
} from '../../utils/checkout-helpers';
import CouponOffersModal from '../../components/CouponOffersModal';
import { colors, radii, typography } from '../../theme/tokens';

type PaymentMethod = 'razorpay' | 'cod';

export default function CheckoutScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();
  const route = useRoute<any>();
  const initialCoupon = route.params?.initialCoupon as string | undefined;
  const queryClient = useQueryClient();
  const { isAuthenticated, isGuest, logout, getClient } = useAuth();
  const { data: cart } = useCart();
  const { data: addresses } = useAddresses();
  const { data: profile } = useProfile();
  const createOrder = useCreateOrder();
  const createRazorpayOrder = useCreateRazorpayOrder();
  const verifyRazorpayPayment = useVerifyRazorpayPayment();
  const createRazorpaySubscription = useCreateRazorpaySubscription();
  const verifyRentalSubscription = useVerifyRentalSubscription();
  const validateDiscount = useValidateDiscount();
  const verifyPincode = useVerifyPincode();

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(isExpoGo ? 'cod' : 'razorpay');
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    amount: number;
    message: string;
    type: string;
    badgeText?: string;
    allowedPaymentMethods?: string;
  } | null>(null);
  const [offersModalVisible, setOffersModalVisible] = useState(false);
  const previewCoupon = usePreviewCoupon();
  const [referralCode, setReferralCode] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pincode Verification State (Delhi NCR COD Enforcement)
  const [pincodeVerification, setPincodeVerification] = useState<PincodeVerificationResult | null>(null);
  const [isVerifyingPincode, setIsVerifyingPincode] = useState(false);
  const [pincodeError, setPincodeError] = useState<string | null>(null);

  // Razorpay Checkout Modal & Idempotency State
  const [checkoutModalVisible, setCheckoutModalVisible] = useState(false);
  const [checkoutData, setCheckoutData] = useState<RazorpayCheckoutData | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [paymentStartError, setPaymentStartError] = useState<string | null>(null);
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);
  const attemptRef = useRef<MobileCheckoutAttempt | null>(null);

  const items: any[] = cart?.items ?? [];
  const subtotal = items.reduce((sum: number, item: any) => {
    const price = typeof item.priceAtAdd === 'string' ? parseFloat(item.priceAtAdd) : (item.priceAtAdd as number);
    return sum + (price || 0) * (item.quantity || 1);
  }, 0);

  const discountAmount = appliedDiscount?.amount ?? 0;
  const referralDiscount = 0; // Referral discount applied server-side
  const total = Math.max(0, subtotal - discountAmount - referralDiscount);

  // Check if cart contains any rental items
  const hasLeaseItem = items.some((it: any) => it.purchaseMode === 'lease');
  const hasMixedCart = new Set(items.map((item: any) => item.purchaseMode === 'lease' ? 'lease' : 'sell')).size > 1;

  useEffect(() => {
    if (hasLeaseItem && paymentMethod === 'cod') setPaymentMethod('razorpay');
    if (hasLeaseItem) {
      setAppliedDiscount(null);
      setDiscountCode('');
      setReferralCode('');
    }
  }, [hasLeaseItem, paymentMethod]);

  // Auto-select default address
  useEffect(() => {
    if (addresses && addresses.length > 0 && !selectedAddressId) {
      const defaultAddr = addresses.find((a) => a.isDefault);
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr.id);
      } else if (addresses[0]) {
        setSelectedAddressId(addresses[0].id);
      }
    }
  }, [addresses, selectedAddressId]);

  const selectedAddress = addresses?.find((a) => a.id === selectedAddressId);

  // Verify pincode and Delhi NCR eligibility when selected address changes
  useEffect(() => {
    const pin = selectedAddress?.pincode?.trim() || '';
    if (!pin || pin.length !== 6 || !/^\d{6}$/.test(pin)) {
      setPincodeVerification(null);
      setPincodeError(pin.length > 0 ? 'Please enter a valid 6-digit Indian postal PIN code.' : null);
      return;
    }

    let active = true;
    setIsVerifyingPincode(true);
    setPincodeError(null);

    verifyPincode.mutate(pin, {
      onSuccess: (res) => {
        if (!active) return;
        setIsVerifyingPincode(false);
        setPincodeVerification(res);

        if (!res.valid) {
          setPincodeError(res.message || 'Invalid postal PIN code.');
          if (paymentMethod === 'cod') setPaymentMethod('razorpay');
        } else if (!res.serviceable) {
          setPincodeError('Delivery is currently unavailable to this PIN code.');
          if (paymentMethod === 'cod') setPaymentMethod('razorpay');
        } else if (!res.isDelhiNcr && paymentMethod === 'cod') {
          // Auto-switch to prepaid for locations outside Delhi NCR
          setPaymentMethod('razorpay');
        }
      },
      onError: () => {
        if (!active) return;
        setIsVerifyingPincode(false);
        setPincodeError('Pincode service check failed. Online payment is available.');
      },
    });

    return () => {
      active = false;
    };
  }, [selectedAddressId, selectedAddress?.pincode]);

  const isDelhiNcr = !!(pincodeVerification?.valid && pincodeVerification.serviceable && pincodeVerification.isDelhiNcr);
  const codAvailable = isDelhiNcr;

  const formatPrice = (price: number) => `₹${Math.round(price).toLocaleString('en-IN')}`;

  const checkoutSignature = useMemo(
    () =>
      buildMobileCheckoutSignature({
        userId: profile?.id,
        paymentMethod,
        discountCode: appliedDiscount?.code,
        referralCode,
        addressId: selectedAddressId,
        items: items.map((it: any) => ({
          productId: it.productId,
          variantId: it.variantId || null,
          quantity: it.quantity || 1,
          purchaseMode: it.purchaseMode || 'sell',
          configuration: it.configuration || 'default',
          hasWarranty: Boolean(it.hasWarranty),
          tenureMonths: it.tenureMonths || null,
        })),
      }),
    [profile?.id, paymentMethod, appliedDiscount?.code, referralCode, selectedAddressId, items],
  );

  // Clear pending order reference if cart/address/payment details change.
  useEffect(() => {
    const resolved = resolveMobileCheckoutAttempt(attemptRef.current, checkoutSignature);
    attemptRef.current = resolved;
    setActiveOrderId(resolved.activeOrder?.id ?? null);
  }, [checkoutSignature]);

  // Bounded polling when payment verification returns a non-401 error (confirm via webhook/status).
  useEffect(() => {
    if (!confirmingOrderId) return;
    let cancelled = false;
    let polls = 0;

    const timer = setInterval(async () => {
      if (cancelled || polls >= 5) {
        clearInterval(timer);
        return;
      }
      polls += 1;
      try {
        const refreshed = await getClient().getOrder(confirmingOrderId);
        if (cancelled) return;
        if (refreshed?.paymentStatus === 'PAID' || refreshed?.status === 'CONFIRMED') {
          clearInterval(timer);
          setConfirmingOrderId(null);
          queryClient.invalidateQueries({ queryKey: ['orders'] });
          queryClient.invalidateQueries({ queryKey: ['cart'] });
          queryClient.invalidateQueries({ queryKey: ['order', confirmingOrderId] });
          navigation.navigate('OrderDetail', { orderId: confirmingOrderId });
          Alert.alert('Payment Successful!', 'Your payment has been verified and your order is confirmed.');
        }
      } catch {
        // Ignore transient poll errors; user can still tap Check Order Status.
      }
    }, 3000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [confirmingOrderId, getClient, navigation, queryClient]);

  const apiItems = items.map((it: any) => ({
    productId: it.productId,
    variantId: it.variantId || undefined,
    categoryId: it.product?.categoryId || undefined,
    quantity: it.quantity || 1,
    price: Number(it.priceAtAdd || 0),
    purchaseMode: it.purchaseMode || 'sell',
    hasWarranty: it.hasWarranty,
    warrantyPrice: it.warrantyPrice,
  }));

  const applyCouponByCode = async (codeToApply: string) => {
    const clean = codeToApply.trim().toUpperCase();
    if (!clean || hasLeaseItem) return;

    try {
      const preview = await previewCoupon.mutateAsync({
        code: clean,
        items: apiItems,
        paymentMethod,
      });

      if (preview && preview.valid) {
        const allowed = preview.coupon?.allowedPaymentMethods;
        setAppliedDiscount({
          code: clean,
          amount: preview.savingsAmount,
          message: preview.message,
          type: 'coupon',
          badgeText: preview.coupon?.badgeText,
          allowedPaymentMethods: allowed,
        });
        if (allowed === 'ONLINE_ONLY' || allowed === 'PREPAID') {
          setPaymentMethod('razorpay');
        }
        setDiscountCode('');
        return;
      }
      Alert.alert('Ineligible Coupon', preview?.message || 'This coupon cannot be applied.');
    } catch (err: any) {
      try {
        const refRes = await validateDiscount.mutateAsync({
          code: clean,
          cartTotal: subtotal,
        });
        if (refRes && refRes.valid) {
          setAppliedDiscount({
            code: clean,
            amount: refRes.discountAmount,
            message: refRes.message,
            type: 'referral',
          });
          setDiscountCode('');
          return;
        }
      } catch {
        // Ignore referral validation failure and surface the coupon error below.
      }
      Alert.alert('Invalid Code', err?.message || 'Invalid or expired coupon code.');
    }
  };

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) return;
    await applyCouponByCode(discountCode);
  };

  useEffect(() => {
    if (initialCoupon && !appliedDiscount && !hasLeaseItem && items.length > 0) {
      applyCouponByCode(initialCoupon);
    }
  }, [initialCoupon, hasLeaseItem, items.length]);

  const handleRemoveDiscount = () => {
    setAppliedDiscount(null);
    setDiscountCode('');
  };

  const promptSignInRequired = () => {
    Alert.alert(
      'Sign In Required',
      'Please sign in with a verified account before placing an order or making a payment.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => { void logout(); } },
      ],
    );
  };

  const handlePlaceOrder = async () => {
    if (isSubmitting || confirmingOrderId) return;
    if (!isAuthenticated || isGuest || profile?.isGuest) {
      promptSignInRequired();
      return;
    }

    if (hasMixedCart) {
      Alert.alert('Separate Checkout Required', 'Buy and rent items must be checked out separately. Your cart has not been changed.');
      return;
    }

    if (!selectedAddressId || !selectedAddress) {
      Alert.alert('Address Required', 'Please select a delivery address.');
      return;
    }

    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Your cart is empty.');
      return;
    }

    if (pincodeError) {
      Alert.alert('Invalid Delivery Address', pincodeError);
      return;
    }

    if (paymentMethod === 'cod' && !codAvailable) {
      Alert.alert(
        'COD Unavailable Outside Delhi NCR',
        'Cash on Delivery is available exclusively within Delhi NCR. Please select Online Payment (Razorpay) to proceed.',
      );
      setPaymentMethod('razorpay');
      return;
    }

    setIsSubmitting(true);
    setPaymentStartError(null);

    try {
      const attempt = resolveMobileCheckoutAttempt(attemptRef.current, checkoutSignature);
      attemptRef.current = attempt;

      // Step 1: Reuse still-payable pending order for this cart attempt instead of duplicating
      let order = isOrderStillPayable(attempt.activeOrder) ? attempt.activeOrder! : null;
      if (!order) {
        const payload: {
          discountCode?: string;
          referralCode?: string;
          shippingAddress?: any;
          phone?: string;
          notes?: string;
          paymentMethod?: 'razorpay' | 'cod';
          idempotencyKey?: string;
        } = {
          paymentMethod,
          idempotencyKey: attempt.idempotencyKey,
          shippingAddress: {
            fullName: selectedAddress.fullName ?? '',
            phone: selectedAddress.phone ?? '',
            address: selectedAddress.address,
            city: selectedAddress.city ?? '',
            state: selectedAddress.state ?? '',
            pincode: selectedAddress.pincode ?? '',
            landmark: selectedAddress.landmark ?? '',
          },
        };

        if (appliedDiscount) {
          payload.discountCode = appliedDiscount.code;
        }
        if (referralCode.trim().length > 0) {
          payload.referralCode = referralCode.trim();
        }
        if (selectedAddress.phone) {
          payload.phone = selectedAddress.phone;
        }
        if (notes.trim().length > 0) {
          payload.notes = notes.trim();
        }

        order = await createOrder.mutateAsync(payload);
        attemptRef.current = { ...attempt, activeOrder: order };
      }
      setActiveOrderId(order.id);

      // Step 2: Handle payment method flow
      if (paymentMethod === 'cod') {
        setIsSubmitting(false);
        navigation.navigate('OrderDetail', { orderId: order.id });
        Alert.alert('Order Placed!', `Order #${order.orderNumber || order.id.slice(-8)} has been placed successfully.`);
        return;
      }

      // Step 3: Initialize the provider flow for the order type.
      let modalOpened = false;
      try {
        const customerName = selectedAddress.fullName || profile?.name || 'Valued Customer';
        const customerEmail = profile?.email || '';
        const customerPhone = selectedAddress.phone || profile?.phone || '';
        if (hasLeaseItem) {
          const subscription = await createRazorpaySubscription.mutateAsync(order.id);
          if (!subscription.keyId) throw new Error('Payment gateway key is unavailable');
          setCheckoutData({
            orderId: order.id,
            ...(order.orderNumber ? { orderNumber: order.orderNumber } : {}),
            type: 'rental',
            razorpaySubscriptionId: subscription.subscriptionId,
            amountInPaise: subscription.amount,
            currency: subscription.currency || 'INR',
            keyId: subscription.keyId,
            customer: { name: customerName, email: customerEmail, phone: customerPhone },
            description: `Rental authorization for order #${order.orderNumber || order.id.slice(-8)}`,
          });
        } else {
          const rzpOrder = await createRazorpayOrder.mutateAsync(order.id);
          if (!rzpOrder.keyId) throw new Error('Payment gateway key is unavailable');
          setCheckoutData({
            orderId: order.id,
            ...(order.orderNumber ? { orderNumber: order.orderNumber } : {}),
            type: 'purchase',
            razorpayOrderId: rzpOrder.id,
            amountInPaise: rzpOrder.amount,
            currency: rzpOrder.currency || 'INR',
            keyId: rzpOrder.keyId,
            customer: { name: customerName, email: customerEmail, phone: customerPhone },
            description: `Order #${order.orderNumber || order.id.slice(-8)} - Certified Refurbished`,
          });
        }

        modalOpened = true;
        setCheckoutModalVisible(true);
      } catch (err: any) {
        setIsSubmitting(false);
        const { message, orderWasReleased } = formatPaymentStartError(err);
        if (orderWasReleased) {
          attemptRef.current = rotateMobileCheckoutAttempt(checkoutSignature);
          setActiveOrderId(null);
          queryClient.invalidateQueries({ queryKey: ['orders'] });
        }
        setPaymentStartError(message);
        Alert.alert(
          'Payment Could Not Be Started',
          message,
          [
            {
              text: 'Try Again',
              onPress: () => {
                void handlePlaceOrder();
              },
            },
            ...(orderWasReleased
              ? []
              : [
                  {
                    text: 'View Order',
                    onPress: () => navigation.navigate('OrderDetail', { orderId: order!.id }),
                  },
                ]),
            { text: 'OK', style: 'cancel' },
          ],
        );
      } finally {
        if (!modalOpened) {
          setIsSubmitting(false);
        }
      }
    } catch (error: any) {
      setIsSubmitting(false);
      Alert.alert('Order Failed', error.message || 'Failed to place order. Please try again.');
    }
  };

  const handlePaymentSuccess = async (result: {
    orderId: string;
    razorpayOrderId?: string;
    razorpaySubscriptionId?: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) => {
    setCheckoutModalVisible(false);
    setIsSubmitting(true);

    try {
      if (result.razorpaySubscriptionId) {
        await verifyRentalSubscription.mutateAsync({
          orderId: result.orderId,
          razorpaySubscriptionId: result.razorpaySubscriptionId,
          razorpayPaymentId: result.razorpayPaymentId,
          razorpaySignature: result.razorpaySignature,
        });
      } else if (result.razorpayOrderId) {
        await verifyRazorpayPayment.mutateAsync({
          orderId: result.orderId,
          razorpayOrderId: result.razorpayOrderId,
          razorpayPaymentId: result.razorpayPaymentId,
          razorpaySignature: result.razorpaySignature,
        });
      } else {
        throw new Error('Payment response did not include a valid order or subscription');
      }
      attemptRef.current = null;
      setActiveOrderId(null);
      setIsSubmitting(false);
      navigation.navigate('OrderDetail', { orderId: result.orderId });
      Alert.alert('Payment Successful!', 'Your payment has been verified and your order is confirmed.');
    } catch (err: any) {
      setIsSubmitting(false);
      const status = Number(err?.status || err?.data?.statusCode || 0);
      if (isAuthGuard401(status, err?.data)) {
        return;
      }
      // Show confirming state + bounded polling instead of implying failure after money may be debited.
      attemptRef.current = null;
      setConfirmingOrderId(result.orderId);
    }
  };

  const handlePaymentFailure = (error: { code?: string | number; description?: string }) => {
    setCheckoutModalVisible(false);
    setIsSubmitting(false);
    Alert.alert(
      'Payment Not Completed',
      `${error.description || 'The payment attempt was not completed.'} Your order items remain reserved. You can retry payment anytime.`,
      [
        {
          text: 'Retry Payment',
          onPress: () => {
            void handlePlaceOrder();
          },
        },
        {
          text: 'View Order',
          onPress: () => {
            if (activeOrderId) navigation.navigate('OrderDetail', { orderId: activeOrderId });
          },
        },
      ],
    );
  };

  const handlePaymentClose = () => {
    setCheckoutModalVisible(false);
    setIsSubmitting(false);
    if (activeOrderId) {
      Alert.alert(
        'Checkout Paused',
        'Your order has been created and your items are reserved for 15 minutes. You can complete your payment from Order Details.',
        [
          {
            text: 'View Order',
            onPress: () => navigation.navigate('OrderDetail', { orderId: activeOrderId }),
          },
          { text: 'Keep Here', style: 'cancel' },
        ],
      );
    }
  };

  const renderAddressItem = (address: Address) => (
    <TouchableOpacity
      key={address.id}
      style={[styles.addressCard, selectedAddressId === address.id && styles.addressCardSelected]}
      onPress={() => setSelectedAddressId(address.id)}
      activeOpacity={0.8}
    >
      <View style={styles.addressRadio}>
        <View style={[styles.radioOuter, selectedAddressId === address.id && styles.radioOuterSelected]}>
          {selectedAddressId === address.id && <View style={styles.radioInner} />}
        </View>
      </View>
      <View style={styles.addressInfo}>
        <View style={styles.addressHeaderRow}>
          <Text style={styles.addressName}>{address.fullName || 'Recipient'}</Text>
          {address.isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultBadgeText}>DEFAULT</Text>
            </View>
          )}
        </View>
        <Text style={styles.addressText}>{address.address}</Text>
        {address.city && address.state && (
          <Text style={styles.addressText}>
            {address.city}, {address.state} — {address.pincode}
          </Text>
        )}
        {address.phone && <Text style={styles.addressPhone}>Phone: {address.phone}</Text>}
      </View>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Editorial Bench Header */}
        <View style={styles.header}>
          <Text style={styles.brandTag}>[SECURE CHECKOUT // DISPATCH BENCH]</Text>
          <Text style={styles.headerTitle}>Order Authorization</Text>
        </View>

        {(!isAuthenticated || isGuest) && (
          <View style={styles.authAlertCard}>
            <View style={styles.authAlertHeader}>
              <LockSimple size={18} color={colors.accentDefault} weight="bold" />
              <Text style={styles.authAlertTitle}>Sign In Required to Authorize</Text>
            </View>
            <Text style={styles.authAlertBody}>
              Guest sessions cannot finalize transactions. Sign in to link your warranty certificate and pay securely.
            </Text>
            <TouchableOpacity style={styles.authAlertBtn} onPress={() => { void logout(); }}>
              <Text style={styles.authAlertBtnText}>Sign In / Upgrade Account</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Shipping Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <MapPin size={16} color={colors.textPrimary} weight="bold" />
            <Text style={styles.sectionTitle}>DELIVERY ADDRESS</Text>
          </View>

          {addresses && addresses.length > 0 ? (
            addresses.map(renderAddressItem)
          ) : (
            <TouchableOpacity
              style={styles.addAddressButton}
              onPress={() => navigation.navigate('AddAddress', {})}
              activeOpacity={0.8}
            >
              <Plus size={18} color={colors.accentDefault} weight="bold" />
              <Text style={styles.addAddressText}>Add New Delivery Address</Text>
            </TouchableOpacity>
          )}

          {/* Delivery Region & Serviceability Badge */}
          {selectedAddress && (
            <View style={styles.pincodeStatusContainer}>
              {isVerifyingPincode ? (
                <View style={styles.pincodeVerifyingRow}>
                  <ActivityIndicator size="small" color={colors.accentDefault} />
                  <Text style={styles.pincodeVerifyingText}>Verifying Indian postal serviceability...</Text>
                </View>
              ) : pincodeError ? (
                <View style={styles.pincodeErrorRow}>
                  <WarningCircle size={16} color={colors.danger} weight="fill" />
                  <Text style={styles.pincodeErrorText}>{pincodeError}</Text>
                </View>
              ) : pincodeVerification ? (
                <View style={styles.pincodeSuccessRow}>
                  <CheckCircle
                    size={16}
                    color={isDelhiNcr ? colors.verifiedDefault : colors.textPrimary}
                    weight="fill"
                  />
                  <Text style={styles.pincodeSuccessText}>
                    {isDelhiNcr
                      ? 'Delhi NCR Hub: Cash on Delivery & Razorpay Prepaid Available'
                      : 'Pan-India Serviceable: Insured Delivery via Razorpay Prepaid'}
                  </Text>
                </View>
              ) : null}
            </View>
          )}
        </View>

        {/* Rental Subscription Details (AutoPay) */}
        {hasLeaseItem && (
          <View style={styles.rentalNoticeCard}>
            <View style={styles.rentalNoticeHeader}>
              <Clock size={16} color={colors.accentDefault} weight="bold" />
              <Text style={styles.rentalNoticeTitle}>RENTAL AUTOPAY MANDATE</Text>
            </View>
            <Text style={styles.rentalNoticeBody}>
              • First month rental collected at checkout.{'\n'}
              • ₹0 Security Deposit with verified ID.{'\n'}
              • Future monthly rentals charged via Razorpay AutoPay mandate.{'\n'}
              • 30-day notice period for equipment return.
            </Text>
          </View>
        )}

        {/* Payment Method */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <CreditCard size={16} color={colors.textPrimary} weight="bold" />
            <Text style={styles.sectionTitle}>PAYMENT PROTOCOL</Text>
          </View>

          {isExpoGo && (
            <View style={styles.expoGoPaymentBanner}>
              <Info size={16} color={colors.textSecondary} weight="bold" />
              <Text style={styles.expoGoPaymentBannerText}>
                Production Razorpay payments require a native device build.
              </Text>
            </View>
          )}

          {/* Razorpay Online Payment */}
          <TouchableOpacity
            style={[
              styles.paymentOption,
              paymentMethod === 'razorpay' && styles.paymentOptionSelected,
              isExpoGo && { opacity: 0.8 },
            ]}
            onPress={() => {
              if (isExpoGo) {
                Alert.alert('Development Build Required', 'Razorpay native SDK requires a standalone APK/EAS build.');
                return;
              }
              setPaymentMethod('razorpay');
            }}
            activeOpacity={0.8}
          >
            <View style={styles.paymentRadio}>
              <View style={[styles.radioOuter, paymentMethod === 'razorpay' && styles.radioOuterSelected]}>
                {paymentMethod === 'razorpay' && <View style={styles.radioInner} />}
              </View>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={styles.paymentMethodHeaderRow}>
                <Text style={styles.paymentLabel}>Online Prepaid (Instant Dispatch)</Text>
                <View style={styles.secureBadge}>
                  <ShieldCheck size={12} color={colors.verifiedDefault} weight="fill" />
                  <Text style={styles.secureBadgeText}>RAZORPAY</Text>
                </View>
              </View>
              <Text style={styles.paymentSubtext}>
                {hasLeaseItem
                  ? 'First Month Rent + AutoPay Mandate (UPI, Cards, NetBanking)'
                  : 'UPI (GPay / PhonePe / Paytm), Credit / Debit Cards, NetBanking, EMI'}
              </Text>
            </View>
          </TouchableOpacity>

          {!hasLeaseItem && (() => {
            const isCouponOnlineOnly =
              appliedDiscount?.allowedPaymentMethods === 'ONLINE_ONLY' ||
              appliedDiscount?.allowedPaymentMethods === 'PREPAID';
            const isCodAllowed = codAvailable && !isCouponOnlineOnly;

            return (
              <TouchableOpacity
                style={[
                  styles.paymentOption,
                  paymentMethod === 'cod' && styles.paymentOptionSelected,
                  !isCodAllowed && styles.paymentOptionDisabled,
                ]}
                onPress={() => {
                  if (isCouponOnlineOnly) {
                    Alert.alert(
                      'Prepaid Only Coupon',
                      `Coupon ${appliedDiscount.code} is valid on online prepaid payments only. Remove the coupon to select Cash on Delivery.`,
                    );
                    return;
                  }
                  if (!codAvailable) {
                    Alert.alert(
                      'COD Unavailable Outside Delhi NCR',
                      'Cash on Delivery is available exclusively within Delhi NCR. For deliveries outside Delhi NCR, please select Online Payment (Razorpay).',
                    );
                    return;
                  }
                  setPaymentMethod('cod');
                }}
                activeOpacity={0.8}
              >
                <View style={styles.paymentRadio}>
                  <View
                    style={[
                      styles.radioOuter,
                      paymentMethod === 'cod' && styles.radioOuterSelected,
                      !codAvailable && styles.radioOuterDisabled,
                    ]}
                  >
                    {paymentMethod === 'cod' && <View style={styles.radioInner} />}
                  </View>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.paymentMethodHeaderRow}>
                    <Text style={[styles.paymentLabel, !codAvailable && styles.paymentLabelDisabled]}>
                      Cash on Delivery (Doorstep Verification)
                    </Text>
                    <View style={codAvailable ? styles.ncrBadge : styles.disabledBadge}>
                      <Text style={codAvailable ? styles.ncrBadgeText : styles.disabledBadgeText}>
                        {codAvailable ? 'DELHI-NCR' : 'NCR ONLY'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.paymentSubtext}>
                    {isCouponOnlineOnly
                      ? `Coupon ${appliedDiscount.code} requires prepaid payment`
                      : codAvailable
                        ? 'Inspect sealed bench package and pay courier upon delivery'
                        : 'Unavailable for this pincode. Please select Online Payment.'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })()}
        </View>

        {/* Discount & Referral Codes */}
        {!hasLeaseItem && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Tag size={16} color={colors.textPrimary} weight="bold" />
              <Text style={styles.sectionTitle}>COUPON & DISCOUNTS</Text>
            </View>

            {appliedDiscount ? (
              <View style={styles.appliedRow}>
                <View style={styles.appliedInfo}>
                  <CheckCircle size={16} color={colors.verifiedDefault} weight="fill" />
                  <Text style={styles.appliedText}>{appliedDiscount.code.toUpperCase()}</Text>
                  {appliedDiscount.badgeText && (
                    <View style={styles.appliedBadgePill}>
                      <Text style={styles.appliedBadgeText}>{appliedDiscount.badgeText}</Text>
                    </View>
                  )}
                  <Text style={styles.appliedAmount}>- {formatPrice(appliedDiscount.amount)}</Text>
                </View>
                <TouchableOpacity onPress={handleRemoveDiscount} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <XCircle size={18} color={colors.textSecondary} weight="fill" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                <TouchableOpacity
                  style={styles.offersBtn}
                  onPress={() => setOffersModalVisible(true)}
                  activeOpacity={0.8}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Sparkle size={15} color={colors.accentDefault} weight="fill" />
                    <Text style={styles.offersBtnText}>View Available Bench Coupons</Text>
                  </View>
                  <Text style={styles.offersBtnArrow}>Select →</Text>
                </TouchableOpacity>

                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.codeInput}
                    placeholder="Enter Coupon Code"
                    placeholderTextColor={colors.textMuted}
                    value={discountCode}
                    onChangeText={setDiscountCode}
                    autoCapitalize="characters"
                    returnKeyType="done"
                  />
                  <TouchableOpacity
                    style={[
                      styles.applyButton,
                      (previewCoupon.isPending || validateDiscount.isPending || !discountCode.trim()) &&
                        styles.applyButtonDisabled,
                    ]}
                    onPress={handleApplyDiscount}
                    disabled={previewCoupon.isPending || validateDiscount.isPending || !discountCode.trim()}
                    activeOpacity={0.8}
                  >
                    {previewCoupon.isPending || validateDiscount.isPending ? (
                      <ActivityIndicator size="small" color={colors.paperWhite} />
                    ) : (
                      <Text style={styles.applyButtonText}>APPLY</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <Text style={[styles.subLabel, { marginTop: 12 }]}>REFERRAL CODE (OPTIONAL)</Text>
            <TextInput
              style={styles.codeInputFull}
              placeholder="e.g. MITRA-REF"
              placeholderTextColor={colors.textMuted}
              value={referralCode}
              onChangeText={setReferralCode}
              autoCapitalize="characters"
              returnKeyType="done"
            />
          </View>
        )}

        {/* Order Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SPECIAL INSTRUCTIONS</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Delivery gate codes, preferred time slot, etc."
            placeholderTextColor={colors.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={2}
            textAlignVertical="top"
          />
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Receipt size={16} color={colors.textPrimary} weight="bold" />
            <Text style={styles.sectionTitle}>ORDER COMMERCIAL BREAKDOWN</Text>
          </View>

          <View style={styles.card}>
            {items.map((item) => (
              <View key={item.id} style={styles.summaryItem}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text style={styles.summaryItemName} numberOfLines={1}>
                    {item.product?.name ?? 'Certified Laptop'} × {item.quantity}
                  </Text>
                  {item.purchaseMode === 'lease' && (
                    <Text style={styles.summaryItemBadge}>Rental Plan (Monthly)</Text>
                  )}
                </View>
                <Text style={styles.summaryItemPrice}>
                  {formatPrice(
                    (typeof item.priceAtAdd === 'string' ? parseFloat(item.priceAtAdd) : item.priceAtAdd) *
                      item.quantity,
                  )}
                </Text>
              </View>
            ))}

            <View style={styles.summaryDivider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Equipment Subtotal</Text>
              <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
            </View>

            {appliedDiscount && (
              <View style={styles.summaryRow}>
                <Text style={styles.discountLabel}>Coupon Savings</Text>
                <Text style={styles.discountValue}>- {formatPrice(discountAmount)}</Text>
              </View>
            )}

            {hasLeaseItem && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Security Deposit</Text>
                <Text style={[styles.summaryValue, { color: colors.verifiedDefault }]}>₹0 (Zero Deposit)</Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Insured Logistics</Text>
              <Text style={[styles.summaryValue, { color: colors.verifiedDefault }]}>FREE</Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>{hasLeaseItem ? 'First Month Due' : 'Total Payable'}</Text>
              {!hasLeaseItem && <Text style={styles.totalValue}>{formatPrice(total)}</Text>}
            </View>
            <Text style={styles.taxNote}>
              Statutory GST itemized on official tax invoice.
            </Text>

            {/* Legal Notice */}
            <View style={styles.legalNoticeWrap}>
              <Text style={styles.legalNoticeText}>
                By placing this order, you agree to LaptopMitra&apos;s{' '}
                <Text style={styles.legalLink} onPress={() => navigation.navigate('Terms')}>
                  Terms
                </Text>
                ,{' '}
                <Text style={styles.legalLink} onPress={() => navigation.navigate('Privacy')}>
                  Privacy
                </Text>
                , and{' '}
                <Text style={styles.legalLink} onPress={() => navigation.navigate('BuybackGuarantee')}>
                  36-Month Buyback Guarantee
                </Text>
                .
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <CouponOffersModal
        visible={offersModalVisible}
        onClose={() => setOffersModalVisible(false)}
        items={apiItems}
        paymentMethod={paymentMethod}
        appliedCode={appliedDiscount?.code ?? null}
        onApplyCoupon={(code, preview) => {
          const allowed = preview.coupon?.allowedPaymentMethods;
          setAppliedDiscount({
            code,
            amount: preview.savingsAmount,
            message: preview.message,
            type: 'coupon',
            badgeText: preview.coupon?.badgeText,
            allowedPaymentMethods: allowed,
          });
          if (allowed === 'ONLINE_ONLY' || allowed === 'PREPAID') {
            setPaymentMethod('razorpay');
          }
          setDiscountCode('');
        }}
      />

      {/* Place Order Button & Payment Status Banners */}
      <View style={styles.bottomBar}>
        {confirmingOrderId ? (
          <View style={styles.confirmingCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <ActivityIndicator size="small" color={colors.accentDefault} />
              <Text style={styles.confirmingTitle}>Confirming payment with banking network...</Text>
            </View>
            <Text style={styles.confirmingText}>{PAYMENT_CONFIRMING_MESSAGE}</Text>
            <TouchableOpacity
              style={styles.confirmingButton}
              onPress={() => navigation.navigate('OrderDetail', { orderId: confirmingOrderId })}
            >
              <Text style={styles.confirmingButtonText}>Check Order Status</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {paymentStartError && (
              <View style={styles.paymentErrorBanner}>
                <Text style={styles.paymentErrorText}>{paymentStartError}</Text>
                <TouchableOpacity onPress={handlePlaceOrder} disabled={isSubmitting}>
                  <Text style={styles.paymentErrorRetry}>Try Again</Text>
                </TouchableOpacity>
              </View>
            )}
            <TouchableOpacity
              style={[styles.placeOrderButton, (isSubmitting || hasMixedCart) && styles.placeOrderButtonDisabled]}
              onPress={handlePlaceOrder}
              disabled={isSubmitting || hasMixedCart}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color={colors.paperWhite} />
              ) : (
                <>
                  <Text style={styles.placeOrderText}>
                    {hasLeaseItem
                      ? 'Continue to AutoPay Setup'
                      : paymentMethod === 'razorpay'
                        ? 'Authorize & Pay with Razorpay'
                        : 'Confirm Cash on Delivery Order'}
                  </Text>
                  {!hasLeaseItem && <Text style={styles.placeOrderTotal}>{formatPrice(total)}</Text>}
                </>
              )}
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Razorpay Secure Checkout Modal */}
      <RazorpayCheckoutModal
        visible={checkoutModalVisible}
        checkoutData={checkoutData}
        onSuccess={handlePaymentSuccess}
        onFailure={handlePaymentFailure}
        onClose={handlePaymentClose}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 120,
    gap: 16,
  },
  header: {
    marginBottom: 4,
    gap: 2,
  },
  brandTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.8,
  },
  headerTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  authAlertCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    padding: 14,
    gap: 8,
  },
  authAlertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  authAlertTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  authAlertBody: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  authAlertBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accentDefault,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.xs,
    marginTop: 4,
  },
  authAlertBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.5,
  },
  section: {
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  sectionTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.8,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 10,
  },
  addressCard: {
    flexDirection: 'row',
    padding: 14,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    backgroundColor: colors.cardBg,
    gap: 12,
  },
  addressCardSelected: {
    borderColor: colors.accentDefault,
  },
  addressRadio: {
    paddingTop: 2,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.borderDefault,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterSelected: {
    borderColor: colors.accentDefault,
  },
  radioOuterDisabled: {
    borderColor: colors.borderHairline,
    backgroundColor: colors.pageBg,
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: colors.accentDefault,
  },
  addressInfo: {
    flex: 1,
    gap: 2,
  },
  addressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addressName: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  defaultBadge: {
    backgroundColor: colors.pageBg,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  defaultBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  addressText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  addressPhone: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  addAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderDefault,
    backgroundColor: colors.cardBg,
    justifyContent: 'center',
    minHeight: 48,
  },
  addAddressText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.5,
  },
  pincodeStatusContainer: {
    marginTop: 4,
  },
  pincodeVerifyingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  pincodeVerifyingText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  pincodeErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  pincodeErrorText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.danger,
  },
  pincodeSuccessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  pincodeSuccessText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.verifiedDefault,
  },
  rentalNoticeCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 12,
    gap: 6,
  },
  rentalNoticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rentalNoticeTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.6,
  },
  rentalNoticeBody: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  expoGoPaymentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.cardBg,
    padding: 10,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  expoGoPaymentBannerText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
    flex: 1,
  },
  paymentOption: {
    flexDirection: 'row',
    padding: 14,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    backgroundColor: colors.cardBg,
    gap: 12,
  },
  paymentOptionSelected: {
    borderColor: colors.accentDefault,
  },
  paymentOptionDisabled: {
    opacity: 0.5,
  },
  paymentRadio: {
    paddingTop: 2,
  },
  paymentMethodHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paymentLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  paymentLabelDisabled: {
    color: colors.textMuted,
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.pageBg,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  secureBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.verifiedDefault,
  },
  ncrBadge: {
    backgroundColor: colors.pageBg,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  ncrBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  disabledBadge: {
    backgroundColor: colors.pageBg,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
  },
  disabledBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.textMuted,
  },
  paymentSubtext: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  appliedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.verifiedDefault,
    padding: 12,
  },
  appliedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  appliedText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  appliedBadgePill: {
    backgroundColor: colors.pageBg,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 2,
  },
  appliedBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.verifiedDefault,
  },
  appliedAmount: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  offersBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    minHeight: 44,
  },
  offersBtnText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  offersBtnArrow: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  codeInput: {
    flex: 1,
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    backgroundColor: colors.cardBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 12,
    minHeight: 44,
    color: colors.textPrimary,
  },
  applyButton: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.xs,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 44,
  },
  applyButtonDisabled: {
    opacity: 0.5,
  },
  applyButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.6,
  },
  subLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  codeInputFull: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    backgroundColor: colors.cardBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 12,
    minHeight: 44,
    color: colors.textPrimary,
  },
  notesInput: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    backgroundColor: colors.cardBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: 12,
    color: colors.textPrimary,
    minHeight: 64,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryItemName: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  summaryItemBadge: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.accentDefault,
  },
  summaryItemPrice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: colors.borderHairline,
    marginVertical: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  summaryLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  discountLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.accentDefault,
  },
  discountValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  totalLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  totalValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 19,
    fontWeight: '800',
    color: colors.accentDefault,
  },
  taxNote: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
  },
  legalNoticeWrap: {
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: 10,
    marginTop: 4,
  },
  legalNoticeText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
  },
  legalLink: {
    color: colors.accentDefault,
    fontWeight: '700',
  },
  bottomBar: {
    backgroundColor: colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    padding: 16,
  },
  placeOrderButton: {
    backgroundColor: colors.accentDefault,
    borderRadius: radii.sm,
    minHeight: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  placeOrderButtonDisabled: {
    opacity: 0.5,
  },
  placeOrderText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.3,
  },
  placeOrderTotal: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 16,
    fontWeight: '800',
    color: colors.paperWhite,
  },
  confirmingCard: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    padding: 14,
    gap: 8,
  },
  confirmingTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  confirmingText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  confirmingButton: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.xs,
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  confirmingButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
  },
  paymentErrorBanner: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radii.xs,
    padding: 10,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentErrorText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.danger,
    flex: 1,
  },
  paymentErrorRetry: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentDefault,
    marginLeft: 8,
  },
});
