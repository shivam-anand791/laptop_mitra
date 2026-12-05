import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { CERTIFIED_BENCH_TRUST } from '@laptopmitra/types';
import {
  ShoppingCart,
  Trash,
  Plus,
  Minus,
  ShieldCheck,
  Tag,
  ArrowRight,
  LockSimple,
  CheckCircle,
  WarningCircle,
  Sparkle,
  Laptop,
  Truck,
  XCircle,
  Check,
} from 'phosphor-react-native';
import {
  useCart,
  useUpdateCartItemQuantity,
  useUpdateCartItem,
  useRemoveCartItem,
  useClearCart,
  useValidateDiscount,
  usePreviewCoupon,
  useSupportConfig,
  useCartSyncState,
  MOBILE_CART_ERROR_MESSAGE,
} from '../../hooks/useApi';
import CouponOffersModal from '../../components/CouponOffersModal';
import { useAuth } from '../../providers/AuthProvider';
import { CartItem } from '@laptopmitra/types';
import { MainStackNavigationProp } from '../../navigation/types';
import Button from '../../components/ui/Button';
import { colors, radii, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export default function CartScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();
  const insets = useSafeAreaInsets();
  const { isDark, colors: themeColors } = useTheme();
  const { isAuthenticated } = useAuth();
  const { data: cart, isLoading, error: cartLoadError, refetch: refetchCart } = useCart();
  const { cartSyncError, isRetryingCartSync, retryCartSync } = useCartSyncState();
  const { data: supportConfig } = useSupportConfig();
  const updateQuantity = useUpdateCartItemQuantity();
  const updateCartItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();

  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    discountType: string;
    discountAmount: number;
    message: string;
    badgeText?: string;
  } | null>(null);
  const [offersModalVisible, setOffersModalVisible] = useState(false);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const validateDiscount = useValidateDiscount();
  const previewCoupon = usePreviewCoupon();

  const handleCheckPincode = () => {
    if (/^\d{6}$/.test(pincode.trim())) {
      setPincodeStatus('✓ Express Insured Delivery Available (Estimated: 2-3 business days)');
    } else {
      setPincodeStatus('⚠️ Please enter a valid 6-digit Indian postal PIN code');
    }
  };

  const formatPrice = (price: number | string) => {
    const num = typeof price === 'string' ? parseFloat(price) : price;
    return `₹${Math.round(num).toLocaleString('en-IN')}`;
  };

  const triggerLayoutAnimation = () => {
    try {
      if (Platform.OS === 'android' && UIManager?.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
      }
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    } catch {}
  };

  const handleQuantityChange = (item: CartItem, delta: number) => {
    const newQuantity = item.quantity + delta;
    if (newQuantity < 1) {
      handleRemoveItem(item);
      return;
    }
    triggerLayoutAnimation();
    setUpdatingItemId(item.id);
    updateQuantity.mutate(
      { itemId: item.id, quantity: newQuantity },
      {
        onSettled: () => setUpdatingItemId(null),
      },
    );
  };

  const handleToggleWarranty = (item: CartItem) => {
    if (item.purchaseMode === 'lease') return;
    triggerLayoutAnimation();
    setUpdatingItemId(item.id);
    updateCartItem.mutate(
      {
        itemId: item.id,
        hasWarranty: !item.hasWarranty,
      },
      {
        onSettled: () => setUpdatingItemId(null),
      },
    );
  };

  const handleRemoveItem = (item: CartItem) => {
    Alert.alert(
      'Remove Item',
      `Remove ${item.product?.name ?? 'this item'} from cart?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            triggerLayoutAnimation();
            removeItem.mutate(item.id);
          },
        },
      ],
    );
  };

  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Remove all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            triggerLayoutAnimation();
            clearCart.mutate();
          },
        },
      ],
    );
  };

  const items = cart?.items ?? [];

  // Calculate Option A Commercial Totals
  const oneTimeTotal = items
    .filter((it: CartItem) => it.purchaseMode !== 'lease')
    .reduce((sum: number, it: CartItem) => {
      const p = typeof it.priceAtAdd === 'string' ? parseFloat(it.priceAtAdd) : (it.priceAtAdd || 0);
      const w = it.hasWarranty ? (typeof it.warrantyPrice === 'string' ? parseFloat(it.warrantyPrice) : (it.warrantyPrice || 1999)) : 0;
      return sum + (p + w) * (it.quantity || 1);
    }, 0);

  const monthlyTotal = items
    .filter((it: CartItem) => it.purchaseMode === 'lease')
    .reduce((sum: number, it: CartItem) => {
      const p = typeof it.priceAtAdd === 'string' ? parseFloat(it.priceAtAdd) : (it.priceAtAdd || 0);
      return sum + p * (it.quantity || 1);
    }, 0);

  const subtotal = oneTimeTotal + monthlyTotal;

  const apiItems = items.map((it: CartItem) => ({
    productId: it.productId,
    variantId: it.variantId || undefined,
    categoryId: it.product?.categoryId || undefined,
    quantity: it.quantity || 1,
    price: Number(it.priceAtAdd || 0),
    purchaseMode: it.purchaseMode || 'sell',
    hasWarranty: it.hasWarranty,
    warrantyPrice: it.warrantyPrice,
  }));

  const handleApplyDiscount = async () => {
    const clean = discountCode.trim().toUpperCase();
    if (!clean) return;

    try {
      const preview = await previewCoupon.mutateAsync({
        code: clean,
        items: apiItems,
      });
      if (preview && preview.valid) {
        setAppliedDiscount({
          code: clean,
          discountType: preview.coupon?.type || 'fixed',
          discountAmount: preview.savingsAmount,
          message: preview.message,
          badgeText: preview.coupon?.badgeText,
        });
        setDiscountCode('');
        return;
      }
      Alert.alert('Ineligible Coupon', preview?.message || 'This coupon cannot be applied.');
    } catch (err: any) {
      // Check referral fallback
      try {
        const refRes = await validateDiscount.mutateAsync({
          code: clean,
          cartTotal: subtotal,
        });
        if (refRes && refRes.valid) {
          setAppliedDiscount({
            code: clean,
            discountType: refRes.discountType ?? 'fixed',
            discountAmount: refRes.discountAmount,
            message: refRes.message,
          });
          setDiscountCode('');
          return;
        }
      } catch {
        // Referral code attempt failed, fall through to primary coupon error
      }
      Alert.alert('Invalid Code', err?.message || 'Invalid or expired coupon code.');
    }
  };

  const handleRemoveDiscount = () => {
    setAppliedDiscount(null);
    setDiscountCode('');
  };

  const itemCount =
    cart?.itemCount ??
    items.reduce((sum: number, item: CartItem) => sum + (item.quantity || 1), 0);

  const finalAmount = appliedDiscount ? Math.max(0, subtotal - appliedDiscount.discountAmount) : subtotal;

  if (!isAuthenticated) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <View style={styles.emptyIconCircle}>
          <LockSimple size={36} color={colors.accentDefault} weight="regular" />
        </View>
        <Text style={styles.emptyTitle}>Sign In to Access Your Bench Cart</Text>
        <Text style={styles.emptySubtitle}>
          Log in with your verified credentials to access saved inspection assets, discounts, and checkout.
        </Text>
        <Button
          title="Login / Register"
          onPress={() => navigation.navigate('Auth' as any)}
          variant="primary"
          size="md"
          style={{ marginTop: spacing.md }}
        />
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top, backgroundColor: themeColors.bgCanvas }]}>
        <ActivityIndicator size="large" color={themeColors.accentDefault} />
        <Text style={[styles.loadingText, { color: themeColors.textMuted }]}>Loading cart...</Text>
      </View>
    );
  }

  if (cartLoadError && items.length === 0) {
    return (
      <View style={[styles.center, { paddingTop: insets.top, backgroundColor: themeColors.bgCanvas }]}>
        <View style={[styles.emptyIconCircle, { backgroundColor: themeColors.cardBg, borderColor: themeColors.borderHairline }]}>
          <WarningCircle size={40} color={colors.danger} weight="light" />
        </View>
        <Text style={[styles.emptyTitle, { color: themeColors.textPrimary }]}>Unable to Sync Cart</Text>
        <Text style={[styles.emptySubtitle, { color: themeColors.textSecondary }]}>{MOBILE_CART_ERROR_MESSAGE}</Text>
        <Button
          title={isRetryingCartSync ? 'Retrying...' : 'Retry Connection'}
          onPress={() => void (cartSyncError ? retryCartSync() : refetchCart())}
          variant="primary"
          size="md"
          style={{ marginTop: spacing.md }}
        />
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={[styles.center, { paddingTop: insets.top, backgroundColor: themeColors.bgCanvas }]}>
        <View style={[styles.emptyIconCircle, { backgroundColor: themeColors.cardBg, borderColor: themeColors.borderHairline }]}>
          <ShoppingCart size={40} color={themeColors.textSecondary} weight="light" />
        </View>
        <Text style={[styles.emptyTitle, { color: themeColors.textPrimary }]}>Your Cart is Empty</Text>
        <Text style={[styles.emptySubtitle, { color: themeColors.textSecondary }]}>
          Explore certified enterprise laptops verified through 50+ diagnostic checks.
        </Text>
        <Button
          title="Explore Certified Laptops"
          onPress={() => navigation.navigate('MainTabs')}
          variant="primary"
          size="md"
          style={{ marginTop: spacing.md }}
        />
      </View>
    );
  }

  const renderItem = ({ item }: { item: CartItem }) => {
    const product = item.product;
    const primaryImage = product?.images?.find((img) => img.isPrimary) ?? product?.images?.[0];
    const isUpdating = updatingItemId === item.id;
    const meta = product?.metadata || {};
    const specs = [meta.ram, meta.storage].filter(Boolean).join(' • ');
    const isLease = item.purchaseMode === 'lease';
    const itemUnitPrice = typeof item.priceAtAdd === 'string' ? parseFloat(item.priceAtAdd) : (item.priceAtAdd || 0);
    const warrantyCost = item.hasWarranty && !isLease ? (typeof item.warrantyPrice === 'string' ? parseFloat(item.warrantyPrice) : (item.warrantyPrice || 1999)) : 0;
    const totalLinePrice = (itemUnitPrice + warrantyCost) * item.quantity;

    return (
      <View
        style={[
          styles.cartCard,
          {
            backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderHairline,
          },
        ]}
      >
        {/* Physical Tag Header */}
        <View style={[styles.cardTagHeader, { borderBottomColor: isDark ? 'rgba(255,255,255,0.06)' : themeColors.borderHairline }]}>
          <View style={styles.tagLeft}>
            <Text style={[styles.tagSerial, { color: themeColors.primary }]}>CERTIFIED BENCH ITEM</Text>
            <View style={[styles.gradeBadge, { backgroundColor: isDark ? '#232725' : '#F7F6F3', borderColor: isDark ? 'rgba(255,255,255,0.1)' : themeColors.borderHairline }]}>
              <Text style={[styles.gradeBadgeText, { color: themeColors.textPrimary }]}>GRADE A+</Text>
            </View>
          </View>
          <View
            style={[
              styles.modeBadge,
              isLease
                ? styles.modeBadgeLease
                : [styles.modeBadgeBuy, { backgroundColor: isDark ? '#232725' : '#F7F6F3', borderColor: isDark ? 'rgba(255,255,255,0.1)' : themeColors.borderHairline }],
            ]}
          >
            <Text
              style={[
                styles.modeBadgeText,
                isLease ? styles.modeBadgeTextLease : [styles.modeBadgeTextBuy, { color: themeColors.textPrimary }],
              ]}
            >
              {isLease ? 'RENTAL / MO' : 'DIRECT BUY'}
            </Text>
          </View>
        </View>

        <View style={styles.cardContentRow}>
          {/* Thumbnail */}
          <View
            style={[
              styles.imageWrap,
              {
                backgroundColor: isDark ? '#222624' : '#F7F6F3',
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderHairline,
              },
            ]}
          >
            {primaryImage ? (
              <Image
                source={{ uri: primaryImage.url }}
                style={styles.image}
                contentFit="contain"
                transition={200}
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Laptop size={28} color={themeColors.textMuted} weight="light" />
              </View>
            )}
            <View style={[styles.placeholderLabel, { backgroundColor: isDark ? '#2E3230' : themeColors.cardBg }]}>
              <Text style={[styles.placeholderText, { color: themeColors.textMuted }]}>INSPECTED</Text>
            </View>
          </View>

          {/* Info */}
          <View style={styles.cardInfo}>
            <Text style={[styles.itemName, { color: themeColors.textPrimary }]} numberOfLines={2}>
              {product?.name ?? 'Refurbished Enterprise Laptop'}
            </Text>

            {specs ? (
              <Text style={[styles.itemSpecs, { color: themeColors.textMuted }]} numberOfLines={1}>
                {specs}
              </Text>
            ) : null}

            {/* Pricing */}
            <View style={styles.cardPriceRow}>
              <Text style={[styles.itemPrice, { color: themeColors.primary }]}>
                {formatPrice(itemUnitPrice)}
                {isLease && <Text style={[styles.perMoNote, { color: themeColors.textMuted }]}> / mo</Text>}
              </Text>
              {item.quantity > 1 && (
                <Text style={[styles.subtotalText, { color: themeColors.textMuted }]}>
                  Line: {formatPrice(totalLinePrice)}
                </Text>
              )}
            </View>

            {/* Lease Option A Notice */}
            {isLease ? (
              <Text style={styles.leaseNoticeText}>
                First month is due at checkout. Future monthly charges follow the AutoPay mandate.
              </Text>
            ) : (
              /* Warranty Toggle for Buy */
              <TouchableOpacity
                style={styles.warrantyToggleRow}
                onPress={() => handleToggleWarranty(item)}
                activeOpacity={0.8}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <View style={[styles.checkboxBox, item.hasWarranty && styles.checkboxBoxActive]}>
                  {item.hasWarranty && <Check size={12} color={colors.paperWhite} weight="bold" />}
                </View>
                <Text style={styles.warrantyToggleText}>
                  {supportConfig?.standardWarrantyDays
                    ? `+${Math.max(1, Math.round(supportConfig.standardWarrantyDays / 30)) * 2}-Mo Warranty`
                    : '+12-Mo Warranty'} ({formatPrice(item.warrantyPrice || 1999)})
                </Text>
              </TouchableOpacity>
            )}

            {/* Stepper and Delete */}
            <View style={styles.cardActionsRow}>
              <View style={styles.stepper}>
                <TouchableOpacity
                  style={[styles.stepperBtn, isUpdating && styles.btnDisabled]}
                  onPress={() => handleQuantityChange(item, -1)}
                  disabled={isUpdating}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityLabel="Decrease quantity"
                >
                  <Minus size={14} color={colors.textPrimary} weight="bold" />
                </TouchableOpacity>
                <Text style={styles.stepperCount}>{item.quantity}</Text>
                <TouchableOpacity
                  style={[styles.stepperBtn, isUpdating && styles.btnDisabled]}
                  onPress={() => handleQuantityChange(item, 1)}
                  disabled={isUpdating}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityLabel="Increase quantity"
                >
                  <Plus size={14} color={colors.textPrimary} weight="bold" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => handleRemoveItem(item)}
                style={styles.deleteBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel="Remove asset from cart"
              >
                <Trash size={17} color={colors.accentDefault} weight="regular" />
                <Text style={styles.deleteBtnText}>REMOVE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 12), backgroundColor: themeColors.bgCanvas }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.brandTag, { color: themeColors.primary }]}>
            SHOPPING CART ({itemCount} {itemCount === 1 ? 'ITEM' : 'ITEMS'})
          </Text>
          <Text style={[styles.title, { color: themeColors.textPrimary }]}>My Cart</Text>
        </View>
        <TouchableOpacity
          onPress={handleClearCart}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.clearBtn}
        >
          <Text style={[styles.clearText, { color: themeColors.accentDefault }]}>CLEAR ALL</Text>
        </TouchableOpacity>
      </View>

      {(cartSyncError || cartLoadError) && (
        <View style={styles.syncErrorBanner}>
          <View style={styles.syncErrorRow}>
            <WarningCircle size={18} color={colors.danger} weight="bold" />
            <Text style={styles.syncErrorText}>{MOBILE_CART_ERROR_MESSAGE}</Text>
          </View>
          <Button
            title={isRetryingCartSync ? 'Retrying...' : 'Retry'}
            onPress={() => void (cartSyncError ? retryCartSync() : refetchCart())}
            variant="primary"
            size="sm"
          />
        </View>
      )}

      {/* Cart items list */}
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom + 180, 200) },
        ]}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <View style={styles.footerSection}>
            {/* Promo / Discount code section */}
            <View
              style={[
                styles.promoCard,
                {
                  backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderHairline,
                },
              ]}
            >
              <View style={styles.sectionHeaderRow}>
                <Tag size={16} color={themeColors.accentDefault} weight="regular" />
                <Text style={[styles.promoCardTitle, { color: themeColors.textPrimary }]}>
                  COUPON & REFERRAL CODE
                </Text>
              </View>

              {appliedDiscount ? (
                <View style={styles.appliedPromoPill}>
                  <View style={styles.appliedPromoLeft}>
                    <CheckCircle size={16} color={colors.verifiedDefault} weight="fill" />
                    <Text style={styles.appliedPromoCode}>{appliedDiscount.code.toUpperCase()}</Text>
                    {appliedDiscount.badgeText && (
                      <View style={styles.appliedBadgePill}>
                        <Text style={styles.appliedBadgeText}>{appliedDiscount.badgeText}</Text>
                      </View>
                    )}
                    <Text style={styles.appliedPromoAmount}>
                      (-{formatPrice(appliedDiscount.discountAmount)})
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={handleRemoveDiscount}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <XCircle size={18} color={themeColors.textSecondary} weight="fill" />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ gap: spacing.xs }}>
                  <TouchableOpacity
                    style={[
                      styles.viewOffersButton,
                      {
                        backgroundColor: isDark ? '#232725' : '#FFF9F5',
                        borderColor: isDark ? 'rgba(255,107,43,0.3)' : '#FFD9C6',
                      },
                    ]}
                    onPress={() => setOffersModalVisible(true)}
                    activeOpacity={0.8}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Sparkle size={15} color={themeColors.accentDefault} weight="fill" />
                      <Text style={[styles.viewOffersText, { color: themeColors.textPrimary }]}>
                        View Available Bench Coupons
                      </Text>
                    </View>
                    <Text style={[styles.viewOffersArrow, { color: themeColors.accentDefault }]}>Select →</Text>
                  </TouchableOpacity>

                  <View style={styles.promoInputRow}>
                    <TextInput
                      style={[
                        styles.promoInput,
                        {
                          backgroundColor: isDark ? '#232725' : themeColors.bgCanvas,
                          color: themeColors.textPrimary,
                          borderColor: isDark ? 'rgba(255,255,255,0.1)' : themeColors.borderDefault,
                        },
                      ]}
                      placeholder="e.g. BENCH500"
                      placeholderTextColor={themeColors.textMuted}
                      value={discountCode}
                      onChangeText={setDiscountCode}
                      autoCapitalize="characters"
                      returnKeyType="done"
                    />
                    <TouchableOpacity
                      style={[styles.applyButton, !discountCode.trim() && styles.applyButtonDisabled]}
                      onPress={handleApplyDiscount}
                      disabled={!discountCode.trim() || previewCoupon.isPending || validateDiscount.isPending}
                      activeOpacity={0.8}
                    >
                      {previewCoupon.isPending || validateDiscount.isPending ? (
                        <ActivityIndicator color={colors.paperWhite} size="small" />
                      ) : (
                        <Text style={styles.applyButtonText}>APPLY</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* Delivery Pincode Checker Card */}
            <View
              style={[
                styles.pincodeCard,
                {
                  backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderHairline,
                },
              ]}
            >
              <View style={styles.sectionHeaderRow}>
                <Truck size={16} color={themeColors.textPrimary} weight="regular" />
                <Text style={[styles.pincodeCardTitle, { color: themeColors.textPrimary }]}>
                  DELIVERY ESTIMATION & LOGISTICS
                </Text>
              </View>
              <View style={styles.pincodeInputRow}>
                <TextInput
                  style={[
                    styles.pincodeInput,
                    {
                      backgroundColor: isDark ? '#232725' : themeColors.bgCanvas,
                      color: themeColors.textPrimary,
                      borderColor: isDark ? 'rgba(255,255,255,0.1)' : themeColors.borderDefault,
                    },
                  ]}
                  placeholder="Enter 6-digit Pincode"
                  placeholderTextColor={themeColors.textMuted}
                  keyboardType="number-pad"
                  maxLength={6}
                  value={pincode}
                  onChangeText={(text) => {
                    setPincode(text.replace(/\D/g, ''));
                    if (pincodeStatus) setPincodeStatus(null);
                  }}
                />
                <TouchableOpacity
                  style={[styles.checkButton, !pincode.trim() && styles.applyButtonDisabled]}
                  onPress={handleCheckPincode}
                  disabled={!pincode.trim()}
                  activeOpacity={0.8}
                >
                  <Text style={styles.checkButtonText}>CHECK</Text>
                </TouchableOpacity>
              </View>
              {pincodeStatus && (
                <Text
                  style={[
                    styles.pincodeStatusText,
                    pincodeStatus.startsWith('✓') ? styles.pincodeSuccess : styles.pincodeError,
                  ]}
                >
                  {pincodeStatus}
                </Text>
              )}
            </View>

            {/* Price Breakdown Card */}
            <View
              style={[
                styles.breakdownCard,
                {
                  backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderHairline,
                },
              ]}
            >
              <Text style={[styles.breakdownTitle, { color: themeColors.textPrimary }]}>
                PRICE DETAILS
              </Text>

              {oneTimeTotal > 0 && (
                <View style={styles.breakdownRow}>
                  <Text style={[styles.breakdownLabel, { color: themeColors.textSecondary }]}>Direct Purchase Equipment</Text>
                  <Text style={[styles.breakdownValue, { color: themeColors.textPrimary }]}>{formatPrice(oneTimeTotal)}</Text>
                </View>
              )}

              {monthlyTotal > 0 && (
                <View style={styles.breakdownRow}>
                  <View>
                    <Text style={[styles.breakdownLabel, { color: themeColors.textSecondary }]}>Month 1 Advance Rental</Text>
                    <Text style={[styles.breakdownSubLabel, { color: themeColors.textMuted }]}>
                      (Recurring mandate activates on delivery)
                    </Text>
                  </View>
                  <Text style={[styles.breakdownValue, { color: themeColors.textPrimary }]}>{formatPrice(monthlyTotal)}</Text>
                </View>
              )}

              <View style={styles.breakdownRow}>
                <Text style={[styles.breakdownLabel, { color: themeColors.textSecondary }]}>Subtotal Due at Checkout</Text>
                <Text style={[styles.breakdownValue, { color: themeColors.textPrimary }]}>{formatPrice(subtotal)}</Text>
              </View>

              {appliedDiscount && (
                <View style={styles.breakdownRow}>
                  <Text style={styles.discountLabel}>Coupon Deduction</Text>
                  <Text style={styles.discountValue}>- {formatPrice(appliedDiscount.discountAmount)}</Text>
                </View>
              )}

              <View style={styles.breakdownRow}>
                <Text style={[styles.breakdownLabel, { color: themeColors.textSecondary }]}>Insured Pan-India Logistics</Text>
                <Text style={styles.freeShippingBadge}>FREE</Text>
              </View>

              <View style={[styles.divider, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderHairline }]} />

              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, { color: themeColors.textPrimary }]}>Total Amount</Text>
                <Text style={[styles.totalValue, { color: themeColors.primary }]}>{formatPrice(finalAmount)}</Text>
              </View>
              <Text style={[styles.taxNotice, { color: themeColors.textMuted }]}>
                All statutory GST taxes calculated and itemized on invoice.
              </Text>

              {/* Trust & Guarantee Badges */}
              <View style={[styles.trustSection, { borderTopColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderHairline }]}>
                <View style={styles.trustItem}>
                  <ShieldCheck size={14} color={colors.verifiedDefault} weight="fill" />
                  <Text style={[styles.trustText, { color: themeColors.textSecondary }]}>
                    {CERTIFIED_BENCH_TRUST.benchCheckCount}+ Point Inspected & 256-Bit Encrypted
                  </Text>
                </View>
                <View style={styles.trustItem}>
                  <CheckCircle size={14} color={colors.verifiedDefault} weight="fill" />
                  <Text style={[styles.trustText, { color: themeColors.textSecondary }]}>
                    {supportConfig?.returnWindowDays
                      ? `${supportConfig.returnWindowDays}-Day Doorstep Replacement Guarantee`
                      : '7-Day Replacement Guarantee'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        }
      />

      {/* Sticky Bottom Bar */}
      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom: Math.max(insets.bottom, 14) + 68,
            backgroundColor: themeColors.cardBg,
            borderTopColor: themeColors.borderHairline,
          },
        ]}
      >
        <View style={styles.bottomPriceWrap}>
          <Text style={styles.bottomPriceLabel}>TOTAL PAYABLE</Text>
          <Text style={styles.bottomPriceValue}>{formatPrice(finalAmount)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.checkoutBtn, Boolean(cartSyncError || cartLoadError) && styles.btnDisabled]}
          onPress={() =>
            navigation.navigate(
              'Checkout',
              appliedDiscount ? ({ initialCoupon: appliedDiscount.code } as any) : undefined,
            )
          }
          disabled={Boolean(cartSyncError || cartLoadError)}
          activeOpacity={0.85}
        >
          <Text style={styles.checkoutBtnText}>Proceed to Checkout</Text>
          <ArrowRight size={18} color={colors.paperWhite} weight="bold" />
        </TouchableOpacity>
      </View>

      <CouponOffersModal
        visible={offersModalVisible}
        onClose={() => setOffersModalVisible(false)}
        items={apiItems}
        appliedCode={appliedDiscount?.code ?? null}
        onApplyCoupon={(code, preview) => {
          setAppliedDiscount({
            code,
            discountType: preview.coupon?.type || 'fixed',
            discountAmount: preview.savingsAmount,
            message: preview.message,
            badgeText: preview.coupon?.badgeText,
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  center: {
    flex: 1,
    backgroundColor: colors.pageBg,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: radii.sm,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  loadingText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 12,
    letterSpacing: 0.5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
    backgroundColor: colors.pageBg,
  },
  headerLeft: {
    gap: 2,
  },
  brandTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.8,
  },
  title: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  clearBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  clearText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.6,
  },
  syncErrorBanner: {
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.danger,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  syncErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  syncErrorText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.danger,
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  cartCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 10,
  },
  cardTagHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
    paddingBottom: 8,
  },
  tagLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tagSerial: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  gradeBadge: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    borderRadius: radii.xs,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  gradeBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.xs,
  },
  modeBadgeBuy: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderHairline,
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
    letterSpacing: 0.5,
  },
  modeBadgeTextBuy: {
    color: colors.textPrimary,
  },
  modeBadgeTextLease: {
    color: colors.accentDefault,
  },
  cardContentRow: {
    flexDirection: 'row',
    gap: 12,
  },
  imageWrap: {
    width: 80,
    height: 80,
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderLabel: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: colors.cardBg,
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderRadius: 2,
  },
  placeholderText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 7,
    fontWeight: '700',
    color: colors.textMuted,
  },
  cardInfo: {
    flex: 1,
    gap: 4,
  },
  itemName: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 18,
  },
  itemSpecs: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  cardPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 2,
  },
  itemPrice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 15,
    fontWeight: '800',
    color: colors.accentDefault,
  },
  perMoNote: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  subtotalText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  leaseNoticeText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 15,
    marginTop: 2,
  },
  warrantyToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    minHeight: 32,
  },
  checkboxBox: {
    width: 16,
    height: 16,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.pageBg,
  },
  checkboxBoxActive: {
    backgroundColor: colors.verifiedDefault,
    borderColor: colors.verifiedDefault,
  },
  warrantyToggleText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
  },
  cardActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    backgroundColor: colors.pageBg,
  },
  stepperBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnDisabled: {
    opacity: 0.4,
  },
  stepperCount: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    paddingHorizontal: 8,
    minWidth: 28,
    textAlign: 'center',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 8,
    minHeight: 44,
  },
  deleteBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.5,
  },
  footerSection: {
    gap: 12,
    marginTop: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  promoCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 8,
  },
  promoCardTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.6,
  },
  viewOffersButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    minHeight: 44,
  },
  viewOffersText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  viewOffersArrow: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  promoInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  promoInput: {
    flex: 1,
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    backgroundColor: colors.pageBg,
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
  appliedPromoPill: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.verifiedDefault,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  appliedPromoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  appliedPromoCode: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  appliedBadgePill: {
    backgroundColor: colors.cardBg,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 2,
  },
  appliedBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.verifiedDefault,
  },
  appliedPromoAmount: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  pincodeCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 8,
  },
  pincodeCardTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.6,
  },
  pincodeInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pincodeInput: {
    flex: 1,
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 12,
    minHeight: 44,
    color: colors.textPrimary,
  },
  checkButton: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 44,
  },
  checkButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.6,
  },
  pincodeStatusText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    lineHeight: 16,
  },
  pincodeSuccess: {
    color: colors.verifiedDefault,
  },
  pincodeError: {
    color: colors.accentDefault,
  },
  breakdownCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 16,
    gap: 10,
  },
  breakdownTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  breakdownLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  breakdownSubLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
  },
  breakdownValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  discountLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.accentDefault,
    fontWeight: '600',
  },
  discountValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  freeShippingBadge: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.verifiedDefault,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderHairline,
    marginVertical: 4,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  totalLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  totalValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 20,
    fontWeight: '800',
    color: colors.accentDefault,
  },
  taxNotice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
  },
  trustSection: {
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: 10,
    gap: 6,
    marginTop: 4,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trustText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bottomPriceWrap: {
    flex: 1,
    gap: 1,
  },
  bottomPriceLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  bottomPriceValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  checkoutBtn: {
    flex: 1.4,
    backgroundColor: colors.accentDefault,
    borderRadius: radii.sm,
    minHeight: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  checkoutBtnText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.3,
  },
});
