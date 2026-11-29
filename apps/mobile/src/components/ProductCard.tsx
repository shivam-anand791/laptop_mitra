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
} from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';
import { Product } from '@laptopmitra/types';
import { radius, spacing, typography } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

export interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onAddToCart?: (() => void) | undefined;
  onBuyNow?: (() => void) | undefined;
  width?: DimensionValue | undefined;
  layout?: ('grid' | 'list') | undefined;
  style?: StyleProp<ViewStyle> | undefined;
}

export default function ProductCard({
  product,
  onPress,
  onAddToCart,
  width,
  layout = 'grid',
  style,
}: ProductCardProps) {
  const { colors, isDark } = useTheme();
  const [isAdded, setIsAdded] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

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
  const serialCode = meta.serial || `LM-${product.id.slice(0, 4).toUpperCase()}`;
  const grade = (meta.grade || 'A+').toUpperCase();
  const batteryHealth = meta.batteryHealth || '92%';
  const specs =
    [meta.processor, meta.ram, meta.storage].filter(Boolean).join(' • ') ||
    [product.category?.name, '8GB RAM', '256GB SSD'].filter(Boolean).join(' • ');

  const gradeIsAPlus = grade === 'A+';

  if (layout === 'list') {
    return (
      <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
        <TouchableOpacity
          style={[
            styles.listCard,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.borderDefault,
              shadowOpacity: isDark ? 0.35 : 0.06,
            },
          ]}
          onPress={handleCardPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel={`${product.name}, Grade ${grade}, price ${formatPrice(product.price)}`}
        >
          {/* Left Thumbnail with Serial Stamp */}
          <View
            style={[
              styles.listThumbContainer,
              {
                backgroundColor: colors.bgCanvas,
                borderColor: colors.borderHairline,
              },
            ]}
          >
            {primaryImage ? (
              <Image
                source={{ uri: primaryImage.url }}
                style={styles.listThumb}
                contentFit="cover"
                transition={200}
              />
            ) : (
              <View style={[styles.listThumbPlaceholder, { backgroundColor: colors.bgCanvas }]}>
                <Cpu size={24} color={colors.textMuted} weight="light" />
                <Text style={[styles.phWatermark, { color: colors.textMuted }]}>PLACEHOLDER</Text>
              </View>
            )}
            <View style={styles.listSerialOverlay}>
              <Text style={styles.listSerialText}>{serialCode}</Text>
            </View>
          </View>

          {/* Right Info Column */}
          <View style={styles.listInfoCol}>
            {/* Header Row: Serial & Grade */}
            <View style={styles.listHeaderRow}>
              <View
                style={[
                  styles.gradeBadge,
                  {
                    backgroundColor: gradeIsAPlus ? colors.accentSubtle : '#FEF3C7',
                    borderColor: gradeIsAPlus ? colors.accentDefault : '#D97706',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.gradeText,
                    { color: gradeIsAPlus ? colors.accentDefault : '#B45309' },
                  ]}
                >
                  GRADE {grade}
                </Text>
              </View>
              <View style={styles.batteryChip}>
                <BatteryCharging size={11} color={colors.verifiedDefault} weight="regular" />
                <Text style={[styles.batteryChipText, { color: colors.verifiedDefault }]}>
                  {batteryHealth}
                </Text>
              </View>
            </View>

            {/* Title */}
            <Text style={[styles.listTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {product.name}
            </Text>

            {/* Specs */}
            <Text style={[styles.listSpecs, { color: colors.textMuted }]} numberOfLines={1}>
              {specs}
            </Text>

            {/* Price & Action Row */}
            <View style={styles.listBottomRow}>
              <View style={styles.priceCol}>
                <Text style={[styles.priceMain, { color: colors.textPrimary }]}>
                  {formatPrice(product.price)}
                </Text>
                {hasDiscount && (
                  <Text style={[styles.comparePrice, { color: colors.textMuted }]}>
                    {formatPrice(comparePriceNum!)}
                  </Text>
                )}
              </View>

              {onAddToCart && product.stock > 0 && (
                <TouchableOpacity
                  style={[
                    styles.quickCartBtn,
                    {
                      borderColor: colors.accentDefault,
                      backgroundColor: isAdded ? colors.accentDefault : colors.cardBg,
                    },
                  ]}
                  onPress={(e) => {
                    e.stopPropagation?.();
                    try {
                      void Haptics.selectionAsync();
                    } catch {}
                    setIsAdded(true);
                    onAddToCart();
                    setTimeout(() => setIsAdded(false), 1500);
                  }}
                  activeOpacity={0.8}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel={isAdded ? 'Added' : 'Add to cart'}
                >
                  {isAdded ? (
                    <CheckCircle size={14} color="#FFFFFF" weight="regular" />
                  ) : (
                    <ShoppingCart size={14} color={colors.accentDefault} weight="light" />
                  )}
                  <Text
                    style={[
                      styles.quickCartText,
                      { color: isAdded ? '#FFFFFF' : colors.accentDefault },
                    ]}
                  >
                    {isAdded ? 'ADDED' : 'ADD'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  // Default: Grid Card (Physical Asset Tag)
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
            borderColor: colors.borderDefault,
            shadowOpacity: isDark ? 0.35 : 0.06,
          },
        ]}
        onPress={handleCardPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.88}
        accessibilityRole="button"
        accessibilityLabel={`${product.name}, Grade ${grade}, price ${formatPrice(product.price)}`}
      >
        {/* Top Asset Header */}
        <View
          style={[
            styles.gridAssetHeader,
            {
              backgroundColor: colors.surfaceSubtle,
              borderBottomColor: colors.borderHairline,
            },
          ]}
        >
          <Text style={[styles.assetSerialText, { color: colors.textSecondary }]}>
            {serialCode}
          </Text>
          <View
            style={[
              styles.gradeBadge,
              {
                backgroundColor: gradeIsAPlus ? colors.accentSubtle : '#FEF3C7',
                borderColor: gradeIsAPlus ? colors.accentDefault : '#D97706',
              },
            ]}
          >
            <Text
              style={[
                styles.gradeText,
                { color: gradeIsAPlus ? colors.accentDefault : '#B45309' },
              ]}
            >
              {grade}
            </Text>
          </View>
        </View>

        {/* Image / Inspection Box */}
        <View
          style={[
            styles.gridImageContainer,
            {
              backgroundColor: colors.bgCanvas,
              borderBottomColor: colors.borderHairline,
            },
          ]}
        >
          {primaryImage ? (
            <Image
              source={{ uri: primaryImage.url }}
              style={styles.gridImage}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={[styles.gridImagePlaceholder, { backgroundColor: colors.bgCanvas }]}>
              <Cpu size={28} color={colors.textMuted} weight="light" />
              <Text style={[styles.phWatermark, { color: colors.textMuted }]}>PLACEHOLDER</Text>
            </View>
          )}

          {/* Battery Health Badge */}
          <View
            style={[
              styles.gridBatteryBadge,
              {
                backgroundColor: colors.cardBg,
                borderColor: colors.borderHairline,
              },
            ]}
          >
            <BatteryCharging size={10} color={colors.verifiedDefault} weight="regular" />
            <Text style={[styles.gridBatteryText, { color: colors.verifiedDefault }]}>
              {batteryHealth}
            </Text>
          </View>

          {hasDiscount && discountPercent > 0 && (
            <View style={[styles.discountBadge, { backgroundColor: colors.accentDefault }]}>
              <Text style={styles.discountText}>-{discountPercent}%</Text>
            </View>
          )}
        </View>

        {/* Card Info Body */}
        <View style={styles.gridBody}>
          {/* Brand / Category Micro Header */}
          <Text
            style={[styles.gridMicroMeta, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {product.category?.name ? product.category.name.toUpperCase() : 'CERTIFIED BENCH'}
          </Text>

          {/* Product Title */}
          <Text style={[styles.gridTitle, { color: colors.textPrimary }]} numberOfLines={2}>
            {product.name}
          </Text>

          {/* Spec Row */}
          <Text style={[styles.gridSpecs, { color: colors.textMuted }]} numberOfLines={1}>
            {specs}
          </Text>

          {/* Hairline Divider */}
          <View style={[styles.hairlineDivider, { backgroundColor: colors.borderHairline }]} />

          {/* Price & Action Area */}
          <View style={styles.gridFooter}>
            <View style={styles.priceCol}>
              <Text style={[styles.priceMain, { color: colors.textPrimary }]}>
                {formatPrice(product.price)}
              </Text>
              {hasDiscount && (
                <Text style={[styles.comparePrice, { color: colors.textMuted }]}>
                  {formatPrice(comparePriceNum!)}
                </Text>
              )}
            </View>

            {onAddToCart && product.stock > 0 && (
              <TouchableOpacity
                style={[
                  styles.miniActionBtn,
                  {
                    borderColor: colors.accentDefault,
                    backgroundColor: isAdded ? colors.accentDefault : colors.cardBg,
                  },
                ]}
                onPress={(e) => {
                  e.stopPropagation?.();
                  try {
                    void Haptics.selectionAsync();
                  } catch {}
                  setIsAdded(true);
                  onAddToCart();
                  setTimeout(() => setIsAdded(false), 1500);
                }}
                activeOpacity={0.8}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel={isAdded ? 'Added' : 'Add to cart'}
              >
                {isAdded ? (
                  <CheckCircle size={14} color="#FFFFFF" weight="regular" />
                ) : (
                  <ShoppingCart size={14} color={colors.accentDefault} weight="light" />
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  gridCard: {
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  gridAssetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderBottomWidth: 1,
  },
  assetSerialText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  gradeBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  gradeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
  },
  gridImageContainer: {
    width: '100%',
    aspectRatio: 1.15,
    position: 'relative',
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  phWatermark: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 7,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  gridBatteryBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  gridBatteryText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
  },
  discountBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: radius.xs,
  },
  discountText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  gridBody: {
    padding: spacing.sm,
    gap: 3,
  },
  gridMicroMeta: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  gridTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  gridSpecs: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    marginTop: 1,
  },
  hairlineDivider: {
    height: 1,
    marginVertical: 4,
  },
  gridFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  priceCol: {
    justifyContent: 'center',
  },
  priceMain: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '700',
  },
  comparePrice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    textDecorationLine: 'line-through',
  },
  miniActionBtn: {
    width: 28,
    height: 28,
    borderRadius: radius.xs,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // List Card Styles
  listCard: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
    padding: spacing.xs + 2,
    gap: spacing.sm,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  listThumbContainer: {
    width: 90,
    height: 90,
    borderRadius: radius.sm,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listThumb: {
    width: '100%',
    height: '100%',
  },
  listThumbPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  listSerialOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(17, 17, 16, 0.75)',
    paddingVertical: 1,
    alignItems: 'center',
  },
  listSerialText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 7,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  listInfoCol: {
    flex: 1,
    gap: 2,
  },
  listHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  batteryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  batteryChipText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '600',
  },
  listTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '600',
  },
  listSpecs: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
  },
  listBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  quickCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  quickCartText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
  },
});
