import { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  StyleProp,
  DimensionValue,
  Animated,
} from 'react-native';
import { Image } from 'expo-image';
import {
  ShoppingCart,
  CheckCircle,
  BatteryCharging,
  Cpu,
  Heart,
  ShieldCheck,
} from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';
import { Product } from '@laptopmitra/types';
import { radius, typography } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

export interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onAddToCart?: (() => void) | undefined;
  onBuyNow?: (() => void) | undefined;
  onToggleWishlist?: (() => void) | undefined;
  isWishlisted?: boolean | undefined;
  width?: DimensionValue | undefined;
  layout?: ('grid' | 'list') | undefined;
  style?: StyleProp<ViewStyle> | undefined;
}

export default function ProductCard({
  product,
  onPress,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
  width,
  layout = 'grid',
  style,
}: ProductCardProps) {
  const { colors, isDark } = useTheme();
  const [isAdded, setIsAdded] = useState(false);
  const [liked, setLiked] = useState(isWishlisted);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Heart burst particle animations
  const burstAnim1 = useRef(new Animated.Value(0)).current;
  const burstAnim2 = useRef(new Animated.Value(0)).current;

  const triggerHeartBurst = () => {
    burstAnim1.setValue(0);
    burstAnim2.setValue(0);

    Animated.parallel([
      Animated.timing(burstAnim1, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(burstAnim2, {
        toValue: 1,
        duration: 750,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
      friction: 8,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
    }).start();
  };

  const handleCardPress = () => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // safe fallback
    }
    onPress();
  };

  const handleWishlistPress = (e?: any) => {
    e?.stopPropagation?.();
    const newLiked = !liked;
    setLiked(newLiked);
    if (newLiked) {
      triggerHeartBurst();
    }
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // safe fallback
    }
    if (onToggleWishlist) {
      onToggleWishlist();
    }
  };

  const formatPrice = (price: number | string) => {
    const num = typeof price === 'string' ? parseFloat(price) : price;
    return `₹${Math.round(num).toLocaleString('en-IN')}`;
  };

  const primaryImage = product.images?.find((img) => img.isPrimary) ?? product.images?.[0];

  const priceNum = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
  const comparePriceNum = product.compareAtPrice
    ? typeof product.compareAtPrice === 'string'
      ? parseFloat(product.compareAtPrice)
      : product.compareAtPrice
    : null;

  const hasDiscount = comparePriceNum !== null && comparePriceNum > priceNum;
  const discountPercent = hasDiscount
    ? Math.round(((comparePriceNum! - priceNum) / comparePriceNum!) * 100)
    : 0;

  // Metadata extraction for Certified Bench
  const meta = (product.metadata as Record<string, any>) || {};
  const grade = (meta.grade || 'A+').toUpperCase();
  const batteryHealth = meta.batteryHealth || '94%';
  const cycleCount = meta.cycleCount || '52';
  const specParts = [meta.cpu || meta.processor, meta.ram, meta.storage].filter(Boolean);
  const specLine = specParts.length > 0 ? specParts.join(' · ') : `${batteryHealth} Batt`;
  const gradeColors =
    grade === 'A+'
      ? { text: colors.gradeAplus, bg: colors.gradeAplusBg, border: colors.accentBorder }
      : grade === 'B'
        ? { text: colors.gradeB, bg: colors.gradeBBg, border: colors.borderDefault }
        : { text: colors.gradeA, bg: colors.gradeABg, border: colors.orangeBorder };
  const studioBackdropBg = isDark ? '#252420' : '#F2EFE9';

  // Heart particle interpolations
  const particle1TranslateY = burstAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -28],
  });
  const particle1TranslateX = burstAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -14],
  });
  const particle1Scale = burstAnim1.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0, 1.2, 0],
  });
  const particle1Opacity = burstAnim1.interpolate({
    inputRange: [0, 0.2, 0.8, 1],
    outputRange: [0, 1, 0.8, 0],
  });

  const particle2TranslateY = burstAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -34],
  });
  const particle2TranslateX = burstAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 16],
  });
  const particle2Scale = burstAnim2.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0, 1.4, 0],
  });
  const particle2Opacity = burstAnim2.interpolate({
    inputRange: [0, 0.2, 0.8, 1],
    outputRange: [0, 1, 0.8, 0],
  });

  // ==========================================
  // 1. LIST LAYOUT (As shown in Video 00:04)
  // ==========================================
  if (layout === 'list') {
    return (
      <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
        <TouchableOpacity
          style={[
            styles.listCard,
            {
              backgroundColor: colors.cardBg,
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.borderHairline,
              shadowOpacity: isDark ? 0.35 : 0.08,
            },
          ]}
          onPress={handleCardPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.88}
        >
          {/* Top Row: Left Image + Right Info */}
          <View style={styles.listTopRow}>
            {/* Left Image */}
            <View
              style={[
                styles.listThumbWrap,
                {
                  backgroundColor: studioBackdropBg,
                  borderColor: colors.borderHairline,
                },
              ]}
            >
              {primaryImage ? (
                <Image
                  source={{ uri: primaryImage.url }}
                  style={styles.listThumb}
                  contentFit="contain"
                  transition={200}
                />
              ) : (
                <View style={styles.listThumbPlaceholder}>
                  <Cpu size={24} color={colors.textMuted} weight="light" />
                </View>
              )}
            </View>

            {/* Right Information */}
            <View style={styles.listInfoCol}>
              <View style={styles.listTitleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.listTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                    {product.name}
                  </Text>
                  <Text style={[styles.listSubtitle, { color: colors.textMuted }]}>
                    Refurbished Laptop
                  </Text>
                </View>

                {/* Grade Badge */}
                <View
                  style={[
                    styles.gradeBadgePill,
                    {
                      backgroundColor: gradeColors.bg,
                      borderColor: gradeColors.border,
                    },
                  ]}
                >
                  <Text style={[styles.gradeBadgeText, { color: gradeColors.text }]}>
                    Grade {grade}
                  </Text>
                </View>
              </View>

              {/* Spec Summary & Diagnostic Badges Row */}
              <Text style={[styles.listSpecLine, { color: colors.textSecondary }]} numberOfLines={1}>
                {specLine}
              </Text>
              <View style={styles.diagnosticRow}>
                <View style={[styles.diagPill, { backgroundColor: colors.verifiedSubtle }]}>
                  <BatteryCharging size={11} color={colors.verifiedDefault} weight="fill" />
                  <Text style={[styles.diagPillText, { color: colors.verifiedDefault }]}>
                    {batteryHealth} Batt
                  </Text>
                </View>
                <View style={[styles.diagPill, { backgroundColor: colors.verifiedSubtle }]}>
                  <ShieldCheck size={11} color={colors.verifiedDefault} weight="fill" />
                  <Text style={[styles.diagPillText, { color: colors.verifiedDefault }]}>
                    {cycleCount} Cycles
                  </Text>
                </View>
              </View>

              {/* Price */}
              <View style={styles.priceRow}>
                <Text style={[styles.priceLarge, { color: colors.primary }]}>
                  {formatPrice(product.price)}
                </Text>
                {hasDiscount && (
                  <Text style={[styles.comparePrice, { color: colors.textMuted }]}>
                    {formatPrice(comparePriceNum!)}
                  </Text>
                )}
              </View>
            </View>
          </View>

          {/* Bottom Dual Action Buttons: Wishlist & Add to Cart */}
          <View style={styles.listActionsRow}>
            <TouchableOpacity
              style={[
                styles.wishlistBtn,
                {
                  backgroundColor: liked
                    ? isDark ? 'rgba(255,107,43,0.15)' : '#FFF0EA'
                    : isDark ? '#232725' : '#F4F2EC',
                  borderColor: liked ? colors.primary : colors.borderHairline,
                },
              ]}
              onPress={handleWishlistPress}
              hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              activeOpacity={0.8}
            >
              <Heart
                size={16}
                color={liked ? colors.primary : colors.textPrimary}
                weight={liked ? 'fill' : 'regular'}
              />
              <Text
                style={[
                  styles.wishlistBtnText,
                  { color: liked ? colors.primary : colors.textPrimary },
                ]}
              >
                Wishlist
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.addToCartBtn,
                {
                  backgroundColor: colors.primary,
                  shadowColor: colors.primary,
                },
              ]}
              onPress={(e) => {
                e.stopPropagation?.();
                try {
                  void Haptics.selectionAsync();
                } catch {
                  // safe fallback
                }
                setIsAdded(true);
                onAddToCart?.();
                setTimeout(() => setIsAdded(false), 1500);
              }}
              hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              activeOpacity={0.85}
            >
              {isAdded ? (
                <CheckCircle size={16} color="#FFFFFF" weight="bold" />
              ) : (
                <ShoppingCart size={16} color="#FFFFFF" weight="bold" />
              )}
              <Text style={styles.addToCartBtnText}>
                {isAdded ? 'Added to Cart' : 'Add to Cart'}
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  // ==========================================
  // 2. GRID LAYOUT (As shown in Video 00:06)
  // ==========================================
  return (
    <Animated.View
      style={[
        { transform: [{ scale: scaleAnim }] },
        width !== undefined ? { width } : { flex: 1 },
        style,
      ]}
    >
      <TouchableOpacity
        style={[
          styles.gridCard,
          {
            backgroundColor: colors.cardBg,
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.borderHairline,
            shadowOpacity: isDark ? 0.35 : 0.08,
          },
        ]}
        onPress={handleCardPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.88}
      >
        {/* Top Right Floating Heart Button with Burst Animation */}
        <View style={styles.floatingHeartWrap}>
          {/* Animated Burst Particles */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.burstParticle,
              {
                opacity: particle1Opacity,
                transform: [
                  { translateY: particle1TranslateY },
                  { translateX: particle1TranslateX },
                  { scale: particle1Scale },
                ],
              },
            ]}
          >
            <Heart size={14} color="#FF4B1F" weight="fill" />
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[
              styles.burstParticle,
              {
                opacity: particle2Opacity,
                transform: [
                  { translateY: particle2TranslateY },
                  { translateX: particle2TranslateX },
                  { scale: particle2Scale },
                ],
              },
            ]}
          >
            <Heart size={12} color="#FF6B2B" weight="fill" />
          </Animated.View>

          <TouchableOpacity
            style={[
              styles.floatingHeartBtn,
              {
                backgroundColor: isDark ? 'rgba(30,32,31,0.85)' : 'rgba(255,255,255,0.9)',
                borderColor: colors.borderHairline,
              },
            ]}
            onPress={handleWishlistPress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            activeOpacity={0.7}
          >
            <Heart
              size={17}
              color={liked ? colors.primary : colors.textMuted}
              weight={liked ? 'fill' : 'regular'}
            />
          </TouchableOpacity>
        </View>

        {/* Top Left Discount Tag if applicable */}
        {hasDiscount && discountPercent > 0 && (
          <View style={[styles.gridDiscountTag, { backgroundColor: colors.primary }]}>
            <Text style={styles.gridDiscountText}>-{discountPercent}%</Text>
          </View>
        )}

        {/* Center Laptop Image on Tonal Studio Backdrop */}
        <View style={[styles.gridImageWrap, { backgroundColor: studioBackdropBg }]}>
          {primaryImage ? (
            <Image
              source={{ uri: primaryImage.url }}
              style={styles.gridImage}
              contentFit="contain"
              transition={200}
            />
          ) : (
            <View style={styles.gridPlaceholder}>
              <Cpu size={32} color={colors.textMuted} weight="light" />
            </View>
          )}
        </View>

        {/* Product Details */}
        <View style={styles.gridDetailsWrap}>
          <Text
            style={[styles.gridTitle, { color: colors.textPrimary }]}
            numberOfLines={2}
          >
            {product.name}
          </Text>

          <Text style={[styles.gridSpecLine, { color: colors.textSecondary }]} numberOfLines={1}>
            {specLine}
          </Text>

          <View style={styles.gridSpecRow}>
            <View style={[styles.gridHealthPill, { backgroundColor: colors.verifiedSubtle }]}>
              <BatteryCharging size={10} color={colors.verifiedDefault} weight="fill" />
              <Text style={[styles.gridHealthText, { color: colors.verifiedDefault }]}>
                {batteryHealth} Batt
              </Text>
            </View>
            <View
              style={[
                styles.gridGradePill,
                { backgroundColor: gradeColors.bg, borderColor: gradeColors.border },
              ]}
            >
              <Text style={[styles.gridGradeText, { color: gradeColors.text }]}>
                Grade {grade}
              </Text>
            </View>
          </View>

          {/* Pricing */}
          <View style={styles.gridPriceRow}>
            <Text style={[styles.gridPrice, { color: colors.primary }]}>
              {formatPrice(product.price)}
            </Text>
            {hasDiscount && (
              <Text style={[styles.gridComparePrice, { color: colors.textMuted }]}>
                {formatPrice(comparePriceNum!)}
              </Text>
            )}
          </View>

          {/* Vibrant Orange Add to Cart Button */}
          <TouchableOpacity
            style={[
              styles.gridAddToCartBtn,
              {
                backgroundColor: isAdded ? colors.verifiedDefault : colors.primary,
                shadowColor: isAdded ? colors.verifiedDefault : colors.primary,
              },
            ]}
            onPress={(e) => {
              e.stopPropagation?.();
              try {
                void Haptics.selectionAsync();
              } catch {
                // safe fallback
              }
              setIsAdded(true);
              onAddToCart?.();
              setTimeout(() => setIsAdded(false), 1500);
            }}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
            activeOpacity={0.85}
          >
            {isAdded ? (
              <CheckCircle size={15} color="#FFFFFF" weight="bold" />
            ) : (
              <ShoppingCart size={15} color="#FFFFFF" weight="bold" />
            )}
            <Text style={styles.gridAddToCartText}>
              {isAdded ? 'Added ✓' : 'Add to Cart'}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // List Layout Styles
  listCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  listTopRow: {
    flexDirection: 'row',
    gap: 12,
  },
  listThumbWrap: {
    width: 105,
    height: 105,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  listThumb: {
    width: 95,
    height: 95,
  },
  listThumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  listInfoCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  listTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 6,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  listSubtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  gradeBadgePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  gradeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  diagnosticRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  diagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  diagPillText: {
    fontSize: 10,
    fontWeight: '600',
  },
  listSpecLine: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    marginTop: 3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  priceLarge: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 16,
    fontWeight: '700',
  },
  comparePrice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  listActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  wishlistBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  wishlistBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  addToCartBtn: {
    flex: 1.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: radius.md,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  addToCartBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  // Grid Layout Styles
  gridCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 10,
    position: 'relative',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  floatingHeartWrap: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
  },
  floatingHeartBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  burstParticle: {
    position: 'absolute',
    top: 6,
    left: 8,
    zIndex: 12,
  },
  gridDiscountTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    zIndex: 5,
  },
  gridDiscountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  gridImageWrap: {
    height: 118,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 32,
    paddingHorizontal: 10,
    paddingBottom: 8,
    marginBottom: 8,
    overflow: 'hidden',
  },
  gridImage: {
    width: '92%',
    height: '100%',
  },
  gridPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridDetailsWrap: {
    gap: 4,
  },
  gridTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  gridSpecLine: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
  },
  gridSpecRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 2,
  },
  gridHealthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: radius.sm,
  },
  gridHealthText: {
    fontSize: 10,
    fontWeight: '700',
  },
  gridGradePill: {
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  gridGradeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  gridPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginVertical: 3,
    flexWrap: 'wrap',
  },
  gridPrice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 15,
    fontWeight: '700',
  },
  gridComparePrice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    textDecorationLine: 'line-through',
  },
  gridAddToCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 36,
    borderRadius: radius.md,
    marginTop: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 2,
  },
  gridAddToCartText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
