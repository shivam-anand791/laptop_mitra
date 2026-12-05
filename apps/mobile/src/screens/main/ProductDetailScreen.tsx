import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  TextInput,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CERTIFIED_BENCH_TRUST } from '@laptopmitra/types';
import {
  MapPin,
  CheckCircle,
  WarningCircle,
  WhatsappLogo,
  ShieldCheck,
  Truck,
  ArrowCounterClockwise,
} from 'phosphor-react-native';
import {
  useProduct,
  useCart,
  useAddToCart,
  useAddToWishlist,
  useWishlist,
  useRemoveWishlistItem,
  useSupportConfig,
  useCartSyncState,
  MOBILE_CART_ERROR_MESSAGE,
} from '../../hooks/useApi';
import { useAuth } from '../../providers/AuthProvider';
import { MainStackParamList, MainStackNavigationProp } from '../../navigation/types';
import CorporateQuoteModal from '../../components/CorporateQuoteModal';
import BuybackCalculatorModal from '../../components/BuybackCalculatorModal';
import TrustStrip from '../../components/ui/TrustStrip';
import PDPHeader from '../../components/pdp/PDPHeader';
import PDPGallery from '../../components/pdp/PDPGallery';
import PDPAssetInfo from '../../components/pdp/PDPAssetInfo';
import PDPSpecGrid from '../../components/pdp/PDPSpecGrid';
import PDPInspectionAccordion from '../../components/pdp/PDPInspectionAccordion';
import StickyBuyBar from '../../components/pdp/StickyBuyBar';
import { ProductDetailSkeleton } from '../../components/Skeleton';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import { RentalTenureMonths } from '@laptopmitra/types';

type ProductDetailRouteProp = RouteProp<MainStackParamList, 'ProductDetail'>;

const FALLBACK_PRODUCT: any = {
  id: 'prod-dell-latitude-7440',
  name: 'Dell Latitude 7440 (Intel Core i7 13th Gen, 16GB RAM, 512GB SSD, 14" FHD)',
  slug: 'dell-latitude-7440',
  description:
    'Reliable, business-grade laptop for work and productivity. Thoroughly bench-tested across 50 hardware checkpoints with genuine Windows 11 Pro, original Dell 65W USB-C charger, and 6-month comprehensive doorstep warranty.',
  shortDescription: 'Reliable, business-grade laptop for work and productivity.',
  price: 78999,
  compareAtPrice: 165000,
  isFeatured: true,
  isNewArrival: false,
  stock: 10,
  images: [
    {
      id: 'img-1',
      url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80',
      isPrimary: true,
    },
    {
      id: 'img-2',
      url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=80',
      isPrimary: false,
    },
  ],
  category: { id: 'cat-biz', name: 'Business Laptops', slug: 'business-laptops' },
  metadata: {
    processor: 'Intel i7 13th Gen',
    cpu: 'Intel Core i7-1365U (10-Core, up to 5.2 GHz)',
    ram: '16GB DDR5 RAM',
    storage: '512GB PCIe NVMe SSD',
    display: '14" FHD (1920 × 1080)',
    screen: '14.0" FHD IPS Anti-Glare 300 nits',
    graphics: 'Intel Iris Xe Graphics',
    gpu: 'Intel Iris Xe',
    os: 'Windows 11 Pro 64-bit Genuine',
    operatingSystem: 'Windows 11 Pro',
    condition: 'Grade A+ (Like New)',
    grade: 'A+',
    batteryHealth: '92%',
    serial: 'LM-7440-0457',
  },
};

export default function ProductDetailScreen() {
  const route = useRoute<ProductDetailRouteProp>();
  const navigation = useNavigation<MainStackNavigationProp>();
  const insets = useSafeAreaInsets();
  const { colors: themeColors, isDark } = useTheme();
  const { productId } = route.params;
  const { isAuthenticated, user } = useAuth();

  const { data: product, isLoading } = useProduct(productId);
  const { data: cartData } = useCart();
  const cartBadgeCount = cartData?.itemCount ?? cartData?.items?.length ?? 0;
  const { data: supportConfig } = useSupportConfig();
  const addToCart = useAddToCart();
  const { retryCartSync } = useCartSyncState();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveWishlistItem();
  const { data: wishlist } = useWishlist();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [corporateModalVisible, setCorporateModalVisible] = useState(false);
  const [quoteModalMode, setQuoteModalMode] = useState<'sell' | 'lease'>('sell');
  const [buybackModalVisible, setBuybackModalVisible] = useState(false);

  // Commercial States
  const activeProduct = product || FALLBACK_PRODUCT;
  const [purchaseMode, setPurchaseMode] = useState<'sell' | 'lease'>('sell');
  const [selectedVariantId] = useState('');
  const [selectedRentalTenure, setSelectedRentalTenure] = useState<RentalTenureMonths>(12);
  const [hasWarranty, setHasWarranty] = useState<boolean>(false);

  useEffect(() => {
    const variant =
      activeProduct?.variants?.find((item: any) => item.id === selectedVariantId) ??
      activeProduct?.variants?.find((item: any) => item.isDefault) ??
      activeProduct?.variants?.[0];
    const plans = variant?.rentalPlans ?? activeProduct?.rentalPlans ?? [];
    if (plans.length && !plans.some((plan: any) => plan.tenureMonths === selectedRentalTenure)) {
      setSelectedRentalTenure(plans[0]?.tenureMonths ?? 12);
    }
  }, [activeProduct, selectedVariantId, selectedRentalTenure]);

  // Delivery Pincode State
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<{
    checked: boolean;
    valid: boolean;
    message?: string;
  } | null>(null);

  const handleCheckPincode = () => {
    const trimmed = pincode.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setPincodeStatus({
        checked: true,
        valid: false,
        message: 'Please enter a valid 6-digit Indian PIN code',
      });
      return;
    }
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 2);
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 4);
    const dateRangeStr = `${minDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} - ${maxDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`;

    setPincodeStatus({
      checked: true,
      valid: true,
      message: `Delivery by ${dateRangeStr} | Express Insured Delivery (Free)`,
    });
  };

  const isWishlisted = Boolean(
    wishlist?.some((item: { productId: string; id: string }) => item.productId === productId),
  );
  const wishlistItem = wishlist?.find(
    (item: { productId: string; id: string }) => item.productId === productId,
  );

  const meta = (activeProduct.metadata as Record<string, any>) || {};
  const serialCode = meta.serial || `LM-${activeProduct.id.slice(0, 4).toUpperCase()}`;
  const grade = (meta.grade || 'A+').toUpperCase();
  const batteryHealth = meta.batteryHealth || '92%';

  const selectedVariant =
    activeProduct.variants?.find((variant: any) => variant.id === selectedVariantId) ??
    activeProduct.variants?.find((variant: any) => variant.isDefault) ??
    activeProduct.variants?.[0];

  const rentalPlans = selectedVariant?.rentalPlans ?? activeProduct.rentalPlans ?? [];
  const activeRentalPlan =
    rentalPlans.find((plan: any) => plan.tenureMonths === selectedRentalTenure) ?? rentalPlans[0];
  const hasLeasePrice = rentalPlans.length > 0;
  const availableStock = selectedVariant?.stock ?? activeProduct.stock ?? 10;
  const allowBackorder = selectedVariant?.allowBackorder ?? activeProduct.allowBackorder ?? false;

  const images: Array<{ id?: string; url: string }> = selectedVariant?.images?.length
    ? selectedVariant.images
    : activeProduct.images && activeProduct.images.length > 0
      ? activeProduct.images
      : FALLBACK_PRODUCT.images;

  const priceNum = Number(selectedVariant?.price ?? activeProduct.price ?? 78999);
  const comparePriceNum =
    selectedVariant?.compareAtPrice != null
      ? Number(selectedVariant.compareAtPrice)
      : activeProduct.compareAtPrice
        ? Number(activeProduct.compareAtPrice)
        : null;

  const hasDiscount = comparePriceNum !== null && comparePriceNum > priceNum;
  const discountPercent = hasDiscount
    ? Math.round(((comparePriceNum! - priceNum) / comparePriceNum!) * 100)
    : undefined;

  const isLease = purchaseMode === 'lease';
  const currentUnitPrice = isLease ? (activeRentalPlan?.monthlyPrice ?? null) : priceNum;

  const handleAddToCart = (onSuccess?: () => void) => {
    if (!isAuthenticated) {
      Alert.alert('Login Required', 'Please login to add items to your cart.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => navigation.navigate('Auth' as any) },
      ]);
      return;
    }
    if (purchaseMode === 'lease' && !hasLeasePrice) {
      Alert.alert(
        'Quote Required',
        'This product does not have a fixed monthly lease price. Please request a quote.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Request Quote',
            onPress: () => {
              setQuoteModalMode('lease');
              setCorporateModalVisible(true);
            },
          },
        ],
      );
      return;
    }
    addToCart.mutate(
      {
        productId,
        quantity: 1,
        purchaseMode,
        ...(selectedVariant ? { variantId: selectedVariant.id } : {}),
        ...(purchaseMode === 'lease' ? { tenureMonths: selectedRentalTenure } : {}),
        hasWarranty: purchaseMode === 'sell' ? hasWarranty : false,
      },
      {
        onSuccess: () => {
          if (onSuccess) {
            onSuccess();
          } else {
            Alert.alert(
              'Added to Cart',
              `${product?.name ?? 'Item'} (${purchaseMode === 'lease' ? 'Rent / Lease' : 'Buy'}) added to your cart.`,
            );
          }
        },
        onError: () =>
          Alert.alert('Cart Update', MOBILE_CART_ERROR_MESSAGE, [
            { text: 'Dismiss', style: 'cancel' },
            { text: 'Retry', onPress: () => void retryCartSync() },
          ]),
      },
    );
  };

  const handleBuyNow = () => {
    handleAddToCart(() => {
      navigation.navigate('Checkout');
    });
  };

  const handleWhatsAppShare = () => {
    const rawPrice = Number(selectedVariant?.price ?? product?.price ?? 0);
    const activePrice = isLease ? (activeRentalPlan?.monthlyPrice ?? null) : rawPrice;

    const priceText =
      activePrice !== null
        ? `Price: ₹${activePrice.toLocaleString('en-IN')}${isLease ? '/month' : ''}`
        : 'Price: On Request';

    const referralText = user?.referralCode
      ? `\nUse my Mitra code *${user.referralCode}* for ₹500 instant discount!`
      : '';
    const message = `Check out this certified refurbished laptop on LaptopMitra:\n*${product?.name || 'Laptop'}*\n${priceText}\nGrade A+ Inspected with ${CERTIFIED_BENCH_TRUST.warrantyMonths}-Month Warranty.${referralText}\nhttps://laptopmitra.in/products/${productId}`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`).catch(() => {
      Alert.alert('Unable to open WhatsApp', 'Please ensure WhatsApp is installed on your device.');
    });
  };

  const handleToggleWishlist = () => {
    if (!isAuthenticated) {
      Alert.alert('Login Required', 'Please login to manage your wishlist.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => navigation.navigate('Auth' as any) },
      ]);
      return;
    }
    if (isWishlisted && wishlistItem) {
      removeFromWishlist.mutate(wishlistItem.id, {
        onSuccess: () => Alert.alert('Removed', 'Item removed from wishlist'),
      });
    } else {
      addToWishlist.mutate(productId, {
        onSuccess: () => Alert.alert('Added', 'Item saved to your wishlist'),
      });
    }
  };

  // Spec Sheet items
  const specItems: { label: string; value: string }[] = [];
  if (meta.processor || meta.cpu)
    specItems.push({ label: 'PROCESSOR', value: String(meta.processor || meta.cpu) });
  if (meta.ram) specItems.push({ label: 'RAM / MEMORY', value: String(meta.ram) });
  if (meta.storage) specItems.push({ label: 'STORAGE', value: String(meta.storage) });
  if (meta.display || meta.screen)
    specItems.push({ label: 'DISPLAY PANEL', value: String(meta.display || meta.screen) });
  if (meta.graphics || meta.gpu)
    specItems.push({ label: 'GRAPHICS / GPU', value: String(meta.graphics || meta.gpu) });
  if (meta.os || meta.operatingSystem)
    specItems.push({ label: 'OPERATING SYSTEM', value: String(meta.os || meta.operatingSystem) });
  specItems.push({ label: 'INSPECTION GRADE', value: `Grade ${grade}` });
  specItems.push({
    label: 'WARRANTY COVERAGE',
    value: supportConfig
      ? `${Math.max(1, Math.round(supportConfig.standardWarrantyDays / 30))}-Month Doorstep Warranty`
      : `${CERTIFIED_BENCH_TRUST.warrantyMonths}-Month Comprehensive Doorstep Warranty`,
  });
  specItems.push({
    label: 'BENCH SKU ID',
    value: activeProduct.sku || activeProduct.id.slice(0, 8).toUpperCase(),
  });

  if (isLoading && !product) {
    return (
      <View style={{ flex: 1, backgroundColor: themeColors.bgCanvas, paddingTop: insets.top }}>
        <ProductDetailSkeleton />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: themeColors.bgCanvas }]}>
      {/* 1. Header */}
      <PDPHeader
        topInset={insets.top}
        serialCode={serialCode}
        cartCount={cartBadgeCount}
        onBack={() => navigation.goBack()}
        onSearch={() => navigation.navigate('Search')}
        onCart={() => navigation.navigate('MainTabs', { screen: 'Cart' } as any)}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 90, 110) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. Gallery */}
        <PDPGallery
          images={images}
          activeIndex={activeImageIndex}
          serialCode={serialCode}
          isWishlisted={isWishlisted}
          onIndexChange={setActiveImageIndex}
          onToggleWishlist={handleToggleWishlist}
        />

        {/* 3. Asset & Grade Header Block */}
        <PDPAssetInfo
          serialCode={serialCode}
          grade={grade}
          batteryHealth={batteryHealth}
          cycleCount={meta.cycleCount || 142}
          title={activeProduct.name}
          subtitle={activeProduct.shortDescription || 'Refurbished & bench-certified hardware'}
          price={currentUnitPrice || priceNum}
          compareAtPrice={comparePriceNum}
          discountPercent={discountPercent}
          onViewEmiPlans={() =>
            Alert.alert(
              'EMI Plans',
              'Flexible 3, 6, 9 & 12-month low-cost EMI available at checkout with major Indian credit/debit cards.',
            )
          }
        />

        {/* 4. Key Spec 4-Card Grid */}
        <PDPSpecGrid
          processor={meta.processor || meta.cpu || 'Intel Core i7 13th Gen'}
          ram={meta.ram || '16GB DDR5'}
          storage={meta.storage || '512GB NVMe SSD'}
          display={meta.display || meta.screen || '14" FHD IPS Anti-Glare'}
        />

        {/* 5. Procurement Mode Selector (Buy Outright vs Rent / Lease) */}
        <View
          style={[
            styles.modeContainer,
            {
              backgroundColor: themeColors.cardBg,
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderDefault,
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.modeTab, purchaseMode === 'sell' && { backgroundColor: themeColors.primary }]}
            onPress={() => setPurchaseMode('sell')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.modeTabText,
                { color: purchaseMode === 'sell' ? '#FFFFFF' : themeColors.textPrimary },
              ]}
            >
              BUY OUTRIGHT
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeTab, purchaseMode === 'lease' && { backgroundColor: themeColors.primary }]}
            onPress={() => {
              setPurchaseMode('lease');
              setHasWarranty(false);
            }}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.modeTabText,
                { color: purchaseMode === 'lease' ? '#FFFFFF' : themeColors.textPrimary },
              ]}
            >
              RENT / LEASE
            </Text>
          </TouchableOpacity>
        </View>

        {/* 6. Single Certified Bench Trust Strip */}
        <TrustStrip />

        {/* 7. Expandable Inspection Accordions */}
        <PDPInspectionAccordion
          description={
            activeProduct.description ||
            activeProduct.shortDescription ||
            `Engineered for premium performance and reliable everyday productivity. Clean OS installation with original drivers and ${CERTIFIED_BENCH_TRUST.benchCheckCount}-point diagnostic pass.`
          }
          specTable={specItems}
        />

        {/* 8. WhatsApp Share Deal Banner */}
        <TouchableOpacity
          style={[
            styles.whatsAppShareBtn,
            {
              backgroundColor: themeColors.greenLight,
              borderColor: themeColors.greenBorder,
            },
          ]}
          onPress={handleWhatsAppShare}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Share deal on WhatsApp and earn affiliate cash"
        >
          <WhatsappLogo size={18} color={themeColors.greenText} weight="regular" />
          <Text style={[styles.whatsAppShareText, { color: themeColors.greenText }]}>
            Share Deal on WhatsApp (Earn 10% Cash)
          </Text>
        </TouchableOpacity>

        {/* 9. 36-Month Buyback Assurance Trust Card */}
        <TouchableOpacity
          style={[
            styles.buybackCard,
            {
              backgroundColor: themeColors.cardBg,
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderDefault,
            },
          ]}
          onPress={() => setBuybackModalVisible(true)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Open 36-month buyback guarantee calculator"
        >
          <View
            style={[
              styles.buybackIconBox,
              {
                backgroundColor: isDark ? '#232725' : themeColors.accentSubtle,
                borderColor: themeColors.accentDefault,
              },
            ]}
          >
            <ShieldCheck size={20} color={themeColors.accentDefault} weight="regular" />
          </View>
          <View style={styles.buybackTextCol}>
            <View style={styles.buybackTagRow}>
              <Text style={styles.buybackTag}>ASSURED BUYBACK</Text>
              <Text style={styles.buybackValue}>UP TO 70% VALUE</Text>
            </View>
            <Text style={[styles.buybackTitle, { color: themeColors.textPrimary }]}>
              36-Month Buyback Guarantee
            </Text>
            <Text style={[styles.buybackSub, { color: themeColors.textMuted }]}>
              Calculate guaranteed return value up to 36 months (70% → 20%)
            </Text>
          </View>
        </TouchableOpacity>

        {/* 10. Delivery & Pincode Checker Card */}
        <View
          style={[
            styles.deliveryCard,
            {
              backgroundColor: themeColors.cardBg,
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderDefault,
            },
          ]}
        >
          <View style={styles.deliveryHeader}>
            <MapPin size={16} color={themeColors.accentDefault} weight="regular" />
            <Text style={[styles.deliveryTitle, { color: themeColors.textPrimary }]}>
              DOORSTEP DELIVERY & PINCODE CHECK
            </Text>
          </View>
          <View style={styles.pincodeRow}>
            <TextInput
              style={[
                styles.pincodeInput,
                {
                  backgroundColor: themeColors.surfaceSubtle,
                  color: themeColors.textPrimary,
                  borderColor: isDark ? 'rgba(255,255,255,0.1)' : themeColors.borderDefault,
                },
              ]}
              placeholder="Enter 6-digit Indian PIN code"
              placeholderTextColor={themeColors.textMuted}
              keyboardType="number-pad"
              maxLength={6}
              value={pincode}
              onChangeText={(text) => {
                setPincode(text);
                if (pincodeStatus) setPincodeStatus(null);
              }}
            />
            <TouchableOpacity
              style={[styles.pincodeBtn, { backgroundColor: themeColors.primary }]}
              onPress={handleCheckPincode}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Verify pincode delivery"
            >
              <Text style={styles.pincodeBtnText}>CHECK</Text>
            </TouchableOpacity>
          </View>

          {pincodeStatus?.checked && (
            <View
              style={[
                styles.pincodeResultBox,
                pincodeStatus.valid ? styles.pincodeSuccess : styles.pincodeError,
              ]}
            >
              {pincodeStatus.valid ? (
                <CheckCircle size={14} color="#166534" weight="fill" />
              ) : (
                <WarningCircle size={14} color="#DC2626" weight="fill" />
              )}
              <Text
                style={[
                  styles.pincodeResultText,
                  pincodeStatus.valid ? styles.pincodeTextSuccess : styles.pincodeTextError,
                ]}
              >
                {pincodeStatus.message}
              </Text>
            </View>
          )}

          <View style={styles.perksList}>
            <View style={styles.perkRow}>
              <Truck size={14} color={colors.verifiedDefault} weight="regular" />
              <Text style={styles.perkText}>Free PAN-India Insured Express Air Courier</Text>
            </View>
            <View style={styles.perkRow}>
              <ArrowCounterClockwise size={14} color={colors.verifiedDefault} weight="regular" />
              <Text style={styles.perkText}>7-Day Doorstep Replacement Guarantee</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Buy Bar */}
      <StickyBuyBar
        price={currentUnitPrice || priceNum}
        isAvailable={availableStock > 0 || allowBackorder}
        isPending={addToCart.isPending}
        bottomInset={insets.bottom}
        onAddToCart={() => handleAddToCart()}
        onBuyNow={handleBuyNow}
      />

      {/* Modals */}
      <CorporateQuoteModal
        visible={corporateModalVisible}
        onClose={() => setCorporateModalVisible(false)}
        prefill={{
          ...(activeProduct?.id ? { productId: String(activeProduct.id) } : {}),
          ...(activeProduct?.name ? { laptopModel: String(activeProduct.name) } : {}),
          mode: quoteModalMode,
          quantity: 5,
        }}
      />

      <BuybackCalculatorModal
        visible={buybackModalVisible}
        onClose={() => setBuybackModalVisible(false)}
        productPrice={priceNum}
        productName={String(activeProduct?.name || 'Laptop')}
        onViewFullPolicy={() => navigation.navigate('BuybackGuarantee')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 110,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bgCanvas,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  loadingText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
  modeContainer: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.cardBg,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: 3,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: radius.xs,
  },
  modeTabActive: {
    backgroundColor: colors.accentDefault,
  },
  modeTabText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  modeTabTextActive: {
    color: '#FFFFFF',
  },
  whatsAppShareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: radius.xs,
    paddingVertical: 10,
  },
  whatsAppShareText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: '#15803D',
    letterSpacing: 0.3,
  },
  buybackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.xs,
    padding: spacing.md,
    gap: 10,
  },
  buybackIconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.xs,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buybackTextCol: {
    flex: 1,
    gap: 2,
  },
  buybackTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buybackTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.5,
  },
  buybackValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    color: colors.verifiedDefault,
    fontWeight: '700',
  },
  buybackTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  buybackSub: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textMuted,
    lineHeight: 15,
  },
  deliveryCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.cardBg,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    gap: 8,
  },
  deliveryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deliveryTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.5,
  },
  pincodeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  pincodeInput: {
    flex: 1,
    height: 40,
    backgroundColor: colors.bgCanvas,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 10,
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    color: colors.textPrimary,
  },
  pincodeBtn: {
    paddingHorizontal: 16,
    height: 40,
    borderRadius: radius.xs,
    backgroundColor: colors.accentDefault,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pincodeBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  pincodeResultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: radius.xs,
  },
  pincodeSuccess: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  pincodeError: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  pincodeResultText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
  },
  pincodeTextSuccess: {
    color: '#166534',
  },
  pincodeTextError: {
    color: '#DC2626',
  },
  perksList: {
    gap: 4,
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  perkText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.textSecondary,
  },
});
