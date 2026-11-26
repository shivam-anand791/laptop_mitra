import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useRoute, useNavigation, RouteProp, useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  FileText,
  ArrowsCounterClockwise,
  ArrowUUpLeft,
  Question,
  Airplane,
  Check,
  Laptop,
} from 'phosphor-react-native';
import {
  useOrder,
  useCancelOrder,
  useReturnOrder,
  useReorder,
  useOrderInvoice,
  useOrderTracking,
  useSupportConfig,
  useCreateRazorpayOrder,
  useVerifyRazorpayPayment,
  useCreateRazorpaySubscription,
  useVerifyRentalSubscription,
  useRequestRentalTermination,
  useProfile,
} from '../../hooks/useApi';
import { useAuth } from '../../providers/AuthProvider';
import { isAuthGuard401 } from '@laptopmitra/api-client';
import RazorpayCheckoutModal, { RazorpayCheckoutData } from '../../components/RazorpayCheckoutModal';
import { nativePaymentsSupported } from '../../utils/capabilities';
import { formatPaymentStartError, PAYMENT_CONFIRMING_MESSAGE } from '../../utils/checkout-helpers';
import ItemSituationHelpModal from '../../components/ItemSituationHelpModal';
import { MainStackParamList, MainStackNavigationProp } from '../../navigation/types';
import {
  getMobileStatusLabel,
  formatIndianRupees,
  canCancelOrder,
  canReturnOrder,
  canDownloadInvoice,
  getRealTrackingSteps,
  getDeliveryEstimateText,
  getWarrantyDisplayText,
} from '../../utils/account-helpers';
import { colors, radii, typography } from '../../theme/tokens';

type OrderDetailRouteProp = RouteProp<MainStackParamList, 'OrderDetail'>;

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function OrderDetailScreen() {
  const route = useRoute<OrderDetailRouteProp>();
  const navigation = useNavigation<MainStackNavigationProp>();
  const { orderId } = route.params;

  const { data: order, isLoading, refetch: refetchOrder, isRefetching: isRefetchingOrder } = useOrder(orderId);
  const { data: invoiceData, refetch: refetchInvoice } = useOrderInvoice(orderId);
  const { data: trackData, refetch: refetchTracking } = useOrderTracking(orderId);
  const { isAuthenticated, isGuest, logout } = useAuth();
  const { data: supportConfig } = useSupportConfig();

  useFocusEffect(
    useCallback(() => {
      void refetchOrder();
      void refetchTracking();
      void refetchInvoice();
    }, [refetchOrder, refetchTracking, refetchInvoice]),
  );

  const cancelOrder = useCancelOrder();
  const returnOrder = useReturnOrder();
  const reorder = useReorder();
  const createRazorpayOrder = useCreateRazorpayOrder();
  const verifyRazorpayPayment = useVerifyRazorpayPayment();
  const createRazorpaySubscription = useCreateRazorpaySubscription();
  const verifyRentalSubscription = useVerifyRentalSubscription();
  const requestRentalTermination = useRequestRentalTermination();
  const { data: profile } = useProfile();

  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [selectedHelpItem, setSelectedHelpItem] = useState<any | null>(null);

  // Razorpay payment state
  const [checkoutModalVisible, setCheckoutModalVisible] = useState(false);
  const [checkoutData, setCheckoutData] = useState<RazorpayCheckoutData | null>(null);
  const [isRetryingPayment, setIsRetryingPayment] = useState(false);
  const [paymentStartError, setPaymentStartError] = useState<string | null>(null);
  const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);

  const handleRefresh = () => {
    void refetchOrder();
    void refetchTracking();
    void refetchInvoice();
  };

  const handleStartRazorpayPayment = async () => {
    if (!order || isRetryingPayment) return;
    if (!isAuthenticated || isGuest) {
      Alert.alert(
        'Sign In Required',
        'Please sign in with your customer account before completing payment.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In', onPress: () => { void logout(); } },
        ],
      );
      return;
    }

    if (!nativePaymentsSupported) {
      Alert.alert(
        'Development Build Required',
        'In-app Razorpay payments require a native APK/device build. Please test with Cash on Delivery or build with EAS.',
      );
      return;
    }

    setIsRetryingPayment(true);
    setPaymentStartError(null);

    try {
      const isLease = order.items?.some((it: any) => it.purchaseMode === 'lease') ?? false;
      const customerName = (order.shippingAddress as any)?.fullName || profile?.name || 'Customer';
      const customerEmail = profile?.email || order.email || '';
      const customerPhone = (order.shippingAddress as any)?.phone || profile?.phone || '';

      if (isLease) {
        const subscription = await createRazorpaySubscription.mutateAsync(order.id);
        if (!subscription.keyId) throw new Error('Payment gateway key is unavailable');
        setCheckoutData({
          orderId: order.id,
          orderNumber: order.orderNumber,
          type: 'rental',
          razorpaySubscriptionId: subscription.subscriptionId,
          amountInPaise: subscription.amount,
          currency: subscription.currency || 'INR',
          keyId: subscription.keyId,
          customer: { name: customerName, email: customerEmail, phone: customerPhone },
          description: `Rental authorization for order #${order.orderNumber}`,
        });
      } else {
        const rzpOrder = await createRazorpayOrder.mutateAsync(order.id);
        if (!rzpOrder.keyId) throw new Error('Payment gateway key is unavailable');
        setCheckoutData({
          orderId: order.id,
          orderNumber: order.orderNumber,
          type: 'purchase',
          razorpayOrderId: rzpOrder.id,
          amountInPaise: rzpOrder.amount,
          currency: rzpOrder.currency || 'INR',
          keyId: rzpOrder.keyId,
          customer: { name: customerName, email: customerEmail, phone: customerPhone },
          description: `Order #${order.orderNumber} - Refurbished Laptop`,
        });
      }

      setCheckoutModalVisible(true);
    } catch (err: any) {
      const { message } = formatPaymentStartError(err);
      setPaymentStartError(message);
      Alert.alert('Unable to Start Payment', message);
    } finally {
      setIsRetryingPayment(false);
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
    setIsRetryingPayment(true);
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
      setIsConfirmingPayment(false);
      Alert.alert('Payment Verified!', 'Your payment was confirmed successfully.');
      void refetchOrder();
    } catch (err: any) {
      const status = Number(err?.status || err?.data?.statusCode || 0);
      if (!isAuthGuard401(status, err?.data)) {
        setIsConfirmingPayment(true);
      }
      void refetchOrder();
    } finally {
      setIsRetryingPayment(false);
    }
  };

  const handlePaymentFailure = (error: { description?: string }) => {
    setCheckoutModalVisible(false);
    setIsRetryingPayment(false);
    Alert.alert('Payment Failed', error.description || 'Payment could not be completed. You can try again.');
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order? This action cannot be undone.',
      [
        { text: 'Keep Order', style: 'cancel' },
        {
          text: 'Yes, Cancel Order',
          style: 'destructive',
          onPress: () =>
            cancelOrder.mutate(orderId, {
              onSuccess: () => {
                Alert.alert('Order Cancelled', 'Your order has been cancelled successfully.');
              },
              onError: (err) => Alert.alert('Error', err.message),
            }),
        },
      ],
    );
  };

  const handleRequestRentalTermination = () => {
    if (!order?.rentalSubscription) return;
    Alert.alert(
      'Request Rental Termination',
      'This request will be reviewed by our team. Your AutoPay mandate remains active until the request is approved.',
      [
        { text: 'Keep Rental', style: 'cancel' },
        {
          text: 'Submit Request',
          onPress: () =>
            requestRentalTermination.mutate(order.rentalSubscription!.id, {
              onSuccess: () => {
                Alert.alert('Request Submitted', 'Your rental termination request is awaiting admin review.');
                void refetchOrder();
              },
              onError: (error) => Alert.alert('Request Failed', error.message),
            }),
        },
      ],
    );
  };

  const handleReturnSubmit = () => {
    if (!returnReason.trim()) {
      Alert.alert('Validation Error', 'Please provide a reason for the return / replacement request.');
      return;
    }

    returnOrder.mutate(
      { orderId, reason: returnReason.trim() },
      {
        onSuccess: (res) => {
          setIsReturnModalOpen(false);
          setReturnReason('');
          Alert.alert(
            'Return Request Submitted',
            res.message ||
              (supportConfig?.firstResponseSlaHours
                ? `Our team aims to review your request within ${supportConfig.firstResponseSlaHours} hours.`
                : 'Our team will review your request.'),
          );
        },
        onError: (err) => Alert.alert('Error', err.message),
      },
    );
  };

  const handleReorder = () => {
    reorder.mutate(orderId, {
      onSuccess: (res) => {
        Alert.alert('Reordered', `${res.itemsAdded} item(s) added to your cart.`);
      },
      onError: (err) => Alert.alert('Error', err.message),
    });
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accentDefault} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Order not found</Text>
      </View>
    );
  }

  const statusCfg = getMobileStatusLabel(order.status, order.paymentStatus, order.returnStatus);
  const isLeaseOrder = order.items?.some((it: any) => it.purchaseMode === 'lease') ?? false;
  const canCancel = !isLeaseOrder && canCancelOrder(order.status);
  const isCancelled = order.status === 'CANCELLED';
  const isPendingRazorpay =
    order.status === 'PENDING' &&
    ['PENDING', 'FAILED'].includes(order.paymentStatus) &&
    ['razorpay', 'razorpay_subscription'].includes(order.paymentMethod || '');

  const returnEligibility = canReturnOrder({
    status: order.status,
    deliveredAt: (order as any).deliveredAt ?? null,
    returnWindowDays: supportConfig?.returnWindowDays ?? 0,
    returnStatus: order.returnStatus,
    isLease: order.items?.some((it: any) => it.purchaseMode === 'lease'),
  });

  const invoiceEligibility = canDownloadInvoice(order as any);
  const realSteps = getRealTrackingSteps(order as any);
  const estimateText = getDeliveryEstimateText((order as any).estimatedDelivery);
  const shippingAddress = order.shippingAddress as Record<string, string> | null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefetchingOrder}
          onRefresh={handleRefresh}
          tintColor={colors.accentDefault}
        />
      }
    >
      {/* Order Header */}
      <View style={styles.headerSection}>
        <View style={styles.headerTopRow}>
          <Text style={styles.orderNumber}>#{order.orderNumber || order.id.slice(-8)}</Text>
          <View style={[styles.statusBadge, { borderColor: statusCfg.text }]}>
            <Text style={[styles.statusBadgeText, { color: statusCfg.text }]}>{statusCfg.label}</Text>
          </View>
        </View>
        <Text style={styles.orderDate}>Authorized on {formatDate(order.createdAt)}</Text>

        {/* Estimated Delivery Banner */}
        <View style={styles.estimateBanner}>
          <Truck size={15} color={colors.verifiedDefault} weight="fill" />
          <Text style={styles.estimateBannerText}>{estimateText}</Text>
        </View>

        {/* Payment Verification in Progress Banner */}
        {isConfirmingPayment && (
          <View style={styles.confirmingCard}>
            <View style={styles.pendingPaymentHeader}>
              <ActivityIndicator size="small" color={colors.accentDefault} />
              <Text style={styles.confirmingTitle}>We&apos;re confirming your payment</Text>
            </View>
            <Text style={styles.confirmingText}>{PAYMENT_CONFIRMING_MESSAGE}</Text>
            <TouchableOpacity
              style={styles.payNowButton}
              onPress={() => void refetchOrder()}
              activeOpacity={0.8}
            >
              <Text style={styles.payNowButtonText}>Check Order Status</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Payment Initialization Error Banner */}
        {paymentStartError && !isConfirmingPayment && (
          <View style={styles.paymentErrorCard}>
            <Text style={styles.paymentErrorText}>{paymentStartError}</Text>
            <TouchableOpacity
              style={styles.paymentErrorRetryButton}
              onPress={handleStartRazorpayPayment}
              disabled={isRetryingPayment}
            >
              <Text style={styles.paymentErrorRetryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Razorpay Pending Payment Retry Banner */}
        {isPendingRazorpay && !isConfirmingPayment && (
          <View style={styles.pendingPaymentCard}>
            <View style={styles.pendingPaymentHeader}>
              <CreditCard size={18} color={colors.accentDefault} weight="bold" />
              <Text style={styles.pendingPaymentTitle}>Payment Incomplete</Text>
            </View>
            <Text style={styles.pendingPaymentText}>
              {isLeaseOrder
                ? 'Your rental equipment is reserved. Authorize the AutoPay mandate to confirm delivery.'
                : 'Your order items are reserved. Complete online payment via Razorpay to confirm.'}
            </Text>
            <TouchableOpacity
              style={styles.payNowButton}
              onPress={handleStartRazorpayPayment}
              disabled={isRetryingPayment}
              activeOpacity={0.85}
            >
              {isRetryingPayment ? (
                <ActivityIndicator size="small" color={colors.paperWhite} />
              ) : (
                <>
                  <ShieldCheck size={16} color={colors.paperWhite} weight="fill" />
                  <Text style={styles.payNowButtonText}>
                    {isLeaseOrder ? 'Authorize & Pay' : 'Complete Payment'} ({formatIndianRupees(order.finalAmount)})
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Quick Action Buttons */}
      <View style={styles.actionButtonRow}>
        {invoiceEligibility.canDownload ? (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setIsInvoiceModalOpen(true)}
            activeOpacity={0.8}
          >
            <FileText size={16} color={colors.textPrimary} weight="bold" />
            <Text style={styles.secondaryButtonText}>Tax Invoice</Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.secondaryButton, styles.buttonDisabled]}>
            <FileText size={16} color={colors.textMuted} weight="light" />
            <Text style={[styles.secondaryButtonText, { color: colors.textMuted }]}>Invoice</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleReorder}
          disabled={reorder.isPending}
          activeOpacity={0.8}
        >
          {reorder.isPending ? (
            <ActivityIndicator size="small" color={colors.accentDefault} />
          ) : (
            <>
              <ArrowsCounterClockwise size={16} color={colors.textPrimary} weight="bold" />
              <Text style={styles.secondaryButtonText}>Reorder</Text>
            </>
          )}
        </TouchableOpacity>

        {returnEligibility.eligible && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setIsReturnModalOpen(true)}
            activeOpacity={0.8}
          >
            <ArrowUUpLeft size={16} color={colors.textPrimary} weight="bold" />
            <Text style={styles.secondaryButtonText}>Return</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => {
            if (order.items && order.items.length > 0) {
              setSelectedHelpItem(order.items[0]);
            } else {
              navigation.navigate('GuidedSupportFlow', { orderId: order.id });
            }
          }}
          activeOpacity={0.8}
        >
          <Question size={16} color={colors.accentDefault} weight="bold" />
          <Text style={styles.secondaryButtonText}>Need Help?</Text>
        </TouchableOpacity>
      </View>

      {/* Real Data-Backed Status Timeline */}
      {!isCancelled && (
        <View style={styles.timelineCard}>
          <Text style={styles.sectionTitle}>DELIVERY BENCH PROGRESS</Text>
          <View style={styles.timeline}>
            {realSteps.map((step, index) => (
              <View key={step.key} style={styles.timelineStep}>
                <View style={styles.timelineDotRow}>
                  <View
                    style={[
                      styles.timelineDot,
                      step.isCompleted && styles.timelineDotActive,
                      step.isCurrent && styles.timelineDotCurrent,
                    ]}
                  >
                    {step.isCompleted && <Check size={11} color={colors.paperWhite} weight="bold" />}
                  </View>
                  {index < realSteps.length - 1 && (
                    <View
                      style={[
                        styles.timelineLine,
                        realSteps[index + 1]?.isCompleted && styles.timelineLineActive,
                      ]}
                    />
                  )}
                </View>
                <View style={{ flex: 1, paddingVertical: 4 }}>
                  <Text style={[styles.timelineLabel, step.isCompleted && styles.timelineLabelActive]}>
                    {step.label}
                  </Text>
                  {step.timestamp && (
                    <Text style={styles.timelineTimestamp}>
                      {new Date(step.timestamp).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
          {trackData?.carrier && (
            <View style={styles.trackInfo}>
              <Airplane size={15} color={colors.textPrimary} weight="bold" />
              <Text style={styles.trackInfoText}>
                Shipped via {trackData.carrier} (AWB: {trackData.trackingNumber})
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Order Items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ORDERED LAPTOPS & BENCH ASSETS</Text>
        {order.items?.map((item: any) => {
          const product = item.product;
          const primaryImage = product?.images?.find((img: any) => img.isPrimary) ?? product?.images?.[0];
          const isLease = item.purchaseMode === 'lease';
          const lineUnitTotal =
            Number(item.price) + (item.hasWarranty && !isLease ? Number(item.warrantyPrice || 1999) : 0);
          const warrantyLabel = getWarrantyDisplayText(item.warrantyMonths, item.hasWarranty);

          return (
            <View key={item.id} style={styles.orderItem}>
              <View style={styles.itemImage}>
                {primaryImage ? (
                  <Image source={{ uri: primaryImage.url }} style={styles.image} contentFit="contain" transition={200} />
                ) : (
                  <Laptop size={28} color={colors.textMuted} weight="light" />
                )}
              </View>
              <View style={styles.itemInfo}>
                <View style={styles.itemBadgeRow}>
                  <View style={[styles.modeBadge, isLease ? styles.modeBadgeLease : styles.modeBadgeBuy]}>
                    <Text style={[styles.modeBadgeText, isLease ? styles.modeBadgeTextLease : styles.modeBadgeTextBuy]}>
                      {isLease ? 'Rent / mo' : 'Direct Buy'}
                    </Text>
                  </View>
                  <View style={styles.gradeBadge}>
                    <Text style={styles.gradeBadgeText}>GRADE A+</Text>
                  </View>
                  {!isLease && (
                    <View style={styles.warrantyBadge}>
                      <Text style={styles.warrantyBadgeText}>{warrantyLabel}</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.itemName} numberOfLines={2}>{product?.name ?? 'Laptop Item'}</Text>
                <Text style={styles.itemDetail}>
                  Qty: {item.quantity} × {formatIndianRupees(item.price)}
                </Text>
                <Text style={styles.itemTotal}>{formatIndianRupees(lineUnitTotal * (item.quantity ?? 1))}</Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Order Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PRICE BREAKDOWN</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatIndianRupees(order.subtotal)}</Text>
          </View>
          {Number(order.discountAmount) > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryDiscountLabel}>Discount Coupon</Text>
              <Text style={styles.summaryDiscountValue}>- {formatIndianRupees(order.discountAmount)}</Text>
            </View>
          )}
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotalLabel}>Grand Total</Text>
            <Text style={styles.summaryTotalValue}>{formatIndianRupees(order.finalAmount)}</Text>
          </View>
        </View>
      </View>

      {/* Shipping Address */}
      {shippingAddress && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DELIVERY DESTINATION</Text>
          <View style={styles.addressCard}>
            {shippingAddress.fullName && <Text style={styles.addressName}>{shippingAddress.fullName}</Text>}
            {shippingAddress.phone && <Text style={styles.addressPhone}>Phone: {shippingAddress.phone}</Text>}
            <Text style={styles.addressText}>{shippingAddress.address || ''}</Text>
            <Text style={styles.addressText}>
              {[shippingAddress.city, shippingAddress.state, shippingAddress.pincode].filter(Boolean).join(', ')}
            </Text>
          </View>
        </View>
      )}

      {/* Payment Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PAYMENT DETAILS</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Payment Status</Text>
            <Text
              style={[
                styles.summaryValue,
                {
                  fontWeight: '700',
                  color:
                    order.paymentStatus === 'PAID' || order.paymentStatus === 'COMPLETED'
                      ? colors.verifiedDefault
                      : colors.accentDefault,
                },
              ]}
            >
              {order.paymentStatus === 'COMPLETED' ? 'Paid' : order.paymentStatus}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Payment Method</Text>
            <Text style={styles.summaryValue}>
              {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay Secure'}
            </Text>
          </View>
        </View>
      </View>

      {/* Cancel or Terminate Rental Button */}
      {canCancel && (
        <TouchableOpacity
          style={[styles.cancelButton, cancelOrder.isPending && styles.cancelButtonDisabled]}
          onPress={handleCancel}
          disabled={cancelOrder.isPending}
          activeOpacity={0.8}
        >
          {cancelOrder.isPending ? (
            <ActivityIndicator size="small" color={colors.danger} />
          ) : (
            <Text style={styles.cancelButtonText}>Cancel Order</Text>
          )}
        </TouchableOpacity>
      )}

      {isLeaseOrder && order.rentalSubscription?.status === 'ACTIVE' && (
        <TouchableOpacity
          style={[styles.cancelButton, requestRentalTermination.isPending && styles.cancelButtonDisabled]}
          onPress={handleRequestRentalTermination}
          disabled={requestRentalTermination.isPending}
          activeOpacity={0.8}
        >
          {requestRentalTermination.isPending ? (
            <ActivityIndicator size="small" color={colors.danger} />
          ) : (
            <Text style={styles.cancelButtonText}>Request Rental Termination</Text>
          )}
        </TouchableOpacity>
      )}

      {/* Return Request Modal */}
      <Modal visible={isReturnModalOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Request Return / Replacement</Text>
            <Text style={styles.modalSubtitle}>
              {supportConfig?.returnWindowDays
                ? `Submit your request within ${supportConfig.returnWindowDays} days of delivery. Our inspection team will review it.`
                : 'Return eligibility follows the current policy. Our inspection team will review your request.'}
            </Text>

            <TextInput
              style={styles.modalInput}
              value={returnReason}
              onChangeText={setReturnReason}
              placeholder="e.g. Screen flickering or battery diagnostic discrepancy..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setIsReturnModalOpen(false)}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSubmitButton}
                onPress={handleReturnSubmit}
                disabled={returnOrder.isPending}
              >
                {returnOrder.isPending ? (
                  <ActivityIndicator size="small" color={colors.paperWhite} />
                ) : (
                  <Text style={styles.modalSubmitButtonText}>Submit Request</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Tax Invoice Modal */}
      <Modal visible={isInvoiceModalOpen} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Tax Invoice</Text>
            <Text style={styles.modalSubtitle}>
              Invoice #{invoiceData?.invoiceNumber || `INV-${order.orderNumber}`}
            </Text>

            <View style={styles.invoiceBreakdown}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Base Amount</Text>
                <Text style={styles.summaryValue}>{formatIndianRupees(order.finalAmount - (order.taxAmount || 0))}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>GST Tax</Text>
                <Text style={styles.summaryValue}>{formatIndianRupees(order.taxAmount || 0)}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryTotalLabel}>Total Paid</Text>
                <Text style={styles.summaryTotalValue}>{formatIndianRupees(order.finalAmount)}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.modalSubmitButton}
              onPress={() => setIsInvoiceModalOpen(false)}
            >
              <Text style={styles.modalSubmitButtonText}>Close Invoice</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Item Situation Help Modal */}
      {selectedHelpItem && (
        <ItemSituationHelpModal
          visible={!!selectedHelpItem}
          onClose={() => setSelectedHelpItem(null)}
          orderId={order.id}
          orderNumber={order.orderNumber}
          orderItemId={selectedHelpItem.id}
          item={selectedHelpItem}
          order={order}
          onOpenReturn={() => setIsReturnModalOpen(true)}
          onNavigateToTicket={(prefill) => {
            navigation.navigate('GuidedSupportFlow', {
              orderId: order.id,
              orderItemId: prefill.orderItemId,
              category: prefill.category,
              subject: prefill.subject,
            } as any);
          }}
        />
      )}

      {/* Razorpay Checkout Modal */}
      <RazorpayCheckoutModal
        visible={checkoutModalVisible}
        checkoutData={checkoutData}
        onSuccess={handlePaymentSuccess}
        onFailure={handlePaymentFailure}
        onClose={() => {
          setCheckoutModalVisible(false);
          setIsRetryingPayment(false);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.pageBg,
  },
  emptyText: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 16,
    color: colors.textSecondary,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  headerSection: {
    gap: 6,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderNumber: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  orderDate: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    color: colors.textMuted,
  },
  estimateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 6,
  },
  estimateBannerText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '700',
    color: colors.verifiedDefault,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.xs,
    borderWidth: 1,
    backgroundColor: colors.cardBg,
  },
  statusBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  confirmingCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    padding: 12,
    gap: 6,
    marginTop: 8,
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
  pendingPaymentCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    padding: 14,
    gap: 8,
    marginTop: 8,
  },
  pendingPaymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pendingPaymentTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pendingPaymentText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  payNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.accentDefault,
    borderRadius: radii.xs,
    paddingVertical: 10,
    minHeight: 44,
  },
  payNowButtonText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '700',
    color: colors.paperWhite,
  },
  paymentErrorCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.danger,
    padding: 12,
    marginTop: 8,
  },
  paymentErrorText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.danger,
  },
  paymentErrorRetryButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accentDefault,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.xs,
    marginTop: 6,
  },
  paymentErrorRetryText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
  },
  actionButtonRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 44,
  },
  secondaryButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  timelineCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 16,
    gap: 12,
  },
  timeline: {
    gap: 12,
  },
  timelineStep: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineDotRow: {
    alignItems: 'center',
    width: 20,
  },
  timelineDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.pageBg,
    borderWidth: 1.5,
    borderColor: colors.borderDefault,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineDotActive: {
    backgroundColor: colors.verifiedDefault,
    borderColor: colors.verifiedDefault,
  },
  timelineDotCurrent: {
    borderColor: colors.accentDefault,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.borderHairline,
    marginVertical: 2,
  },
  timelineLineActive: {
    backgroundColor: colors.verifiedDefault,
  },
  timelineLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  timelineLabelActive: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  timelineTimestamp: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  trackInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: 10,
  },
  trackInfoText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.8,
  },
  orderItem: {
    flexDirection: 'row',
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 12,
    gap: 12,
  },
  itemImage: {
    width: 64,
    height: 64,
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  modeBadge: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
  },
  modeBadgeBuy: {
    backgroundColor: colors.pageBg,
  },
  modeBadgeLease: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.accentDefault,
  },
  modeBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
  },
  modeBadgeTextBuy: {
    color: colors.textPrimary,
  },
  modeBadgeTextLease: {
    color: colors.accentDefault,
  },
  gradeBadge: {
    backgroundColor: colors.pageBg,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  gradeBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  warrantyBadge: {
    backgroundColor: colors.pageBg,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
  },
  warrantyBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.verifiedDefault,
  },
  itemName: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  itemDetail: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  itemTotal: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '800',
    color: colors.accentDefault,
    marginTop: 2,
  },
  summaryCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 8,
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
  summaryDiscountLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.accentDefault,
  },
  summaryDiscountValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: colors.borderHairline,
    marginVertical: 2,
  },
  summaryTotalLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  summaryTotalValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 17,
    fontWeight: '800',
    color: colors.accentDefault,
  },
  addressCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 2,
  },
  addressName: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  addressPhone: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
  addressText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  cancelButton: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radii.xs,
    paddingVertical: 12,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  cancelButtonDisabled: {
    opacity: 0.5,
  },
  cancelButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.danger,
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    gap: 12,
  },
  modalTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  modalSubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  modalInput: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: 10,
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.textPrimary,
    minHeight: 80,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  modalCancelButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  modalCancelButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  modalSubmitButton: {
    backgroundColor: colors.accentDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSubmitButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
  },
  invoiceBreakdown: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    padding: 12,
    gap: 8,
  },
});
