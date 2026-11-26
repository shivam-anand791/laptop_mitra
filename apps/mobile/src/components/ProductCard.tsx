import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  StyleProp,
  DimensionValue,
} from 'react-native';
import { Image } from 'expo-image';
import {
  ShoppingCart,
  CheckCircle,
  BatteryCharging,
  Cpu,
} from 'phosphor-react-native';
import { Product } from '@laptopmitra/types';
import { colors, radius, spacing, typography } from '../theme/tokens';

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
  const [isAdded, setIsAdded] = useState(false);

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
  const specs = [meta.processor, meta.ram, meta.storage].filter(Boolean).join(' • ') ||
    [product.category?.name, '8GB RAM', '256GB SSD'].filter(Boolean).join(' • ');

  // Grade color
  const gradeIsAPlus = grade === 'A+';

  if (layout === 'list') {
    return (
      <TouchableOpacity
        style={[styles.listCard, style]}
        onPress={onPress}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`${product.name}, Grade ${grade}, price ${formatPrice(product.price)}`}
      >
        {/* Left Thumbnail with Serial Stamp */}
        <View style={styles.listThumbContainer}>
          {primaryImage ? (
            <Image
              source={{ uri: primaryImage.url }}
              style={styles.listThumb}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={styles.listThumbPlaceholder}>
              <Cpu size={24} color={colors.textMuted} weight="light" />
              <Text style={styles.phWatermark}>PLACEHOLDER</Text>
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
            <View style={[styles.gradeBadge, gradeIsAPlus ? styles.gradeAPlus : styles.gradeA]}>
              <Text style={[styles.gradeText, gradeIsAPlus ? styles.gradeAPlusText : styles.gradeAText]}>
                GRADE {grade}
              </Text>
            </View>
            <View style={styles.batteryChip}>
              <BatteryCharging size={11} color={colors.verifiedDefault} weight="regular" />
              <Text style={styles.batteryChipText}>{batteryHealth}</Text>
            </View>
          </View>

          {/* Title */}
          <Text style={styles.listTitle} numberOfLines={1}>
            {product.name}
          </Text>

          {/* Specs */}
          <Text style={styles.listSpecs} numberOfLines={1}>
            {specs}
          </Text>

          {/* Price & Action Row */}
          <View style={styles.listBottomRow}>
            <View style={styles.priceCol}>
              <Text style={styles.priceMain}>{formatPrice(product.price)}</Text>
              {hasDiscount && (
                <Text style={styles.comparePrice}>{formatPrice(comparePriceNum!)}</Text>
              )}
            </View>

            {onAddToCart && product.stock > 0 && (
              <TouchableOpacity
                style={[styles.quickCartBtn, isAdded && styles.quickCartBtnAdded]}
                onPress={(e) => {
                  e.stopPropagation?.();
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
                <Text style={[styles.quickCartText, isAdded && styles.quickCartTextAdded]}>
                  {isAdded ? 'ADDED' : 'ADD'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  // Default: Grid Card (Physical Asset Tag)
  return (
    <TouchableOpacity
      style={[
        styles.gridCard,
        width !== undefined ? { width } : { flex: 1 },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, Grade ${grade}, price ${formatPrice(product.price)}`}
    >
      {/* Top Asset Header */}
      <View style={styles.gridAssetHeader}>
        <Text style={styles.assetSerialText}>{serialCode}</Text>
        <View style={[styles.gradeBadge, gradeIsAPlus ? styles.gradeAPlus : styles.gradeA]}>
          <Text style={[styles.gradeText, gradeIsAPlus ? styles.gradeAPlusText : styles.gradeAText]}>
            {grade}
          </Text>
        </View>
      </View>

      {/* Image / Inspection Box */}
      <View style={styles.gridImageContainer}>
        {primaryImage ? (
          <Image
            source={{ uri: primaryImage.url }}
            style={styles.gridImage}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={styles.gridImagePlaceholder}>
            <Cpu size={28} color={colors.textMuted} weight="light" />
            <Text style={styles.phWatermark}>PLACEHOLDER</Text>
          </View>
        )}

        {/* Battery Health Badge */}
        <View style={styles.gridBatteryBadge}>
          <BatteryCharging size={10} color={colors.verifiedDefault} weight="regular" />
          <Text style={styles.gridBatteryText}>{batteryHealth}</Text>
        </View>

        {hasDiscount && discountPercent > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discountPercent}%</Text>
          </View>
        )}
      </View>

      {/* Card Info Body */}
      <View style={styles.gridBody}>
        {/* Brand / Category Micro Header */}
        <Text style={styles.gridMicroMeta} numberOfLines={1}>
          {product.category?.name ? product.category.name.toUpperCase() : 'CERTIFIED BENCH'}
        </Text>

        {/* Product Title */}
        <Text style={styles.gridTitle} numberOfLines={2}>
          {product.name}
        </Text>

        {/* Spec Row */}
        <Text style={styles.gridSpecs} numberOfLines={1}>
          {specs}
        </Text>

        {/* Hairline Divider */}
        <View style={styles.hairlineDivider} />

        {/* Price & Action Area */}
        <View style={styles.gridFooter}>
          <View style={styles.priceCol}>
            <Text style={styles.priceMain}>{formatPrice(product.price)}</Text>
            {hasDiscount && (
              <Text style={styles.comparePrice}>{formatPrice(comparePriceNum!)}</Text>
            )}
          </View>

          {onAddToCart && product.stock > 0 && (
            <TouchableOpacity
              style={[styles.miniActionBtn, isAdded && styles.miniActionBtnAdded]}
              onPress={(e) => {
                e.stopPropagation?.();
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
  );
}

const styles = StyleSheet.create({
  // Grid Card Styles
  gridCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.sm, // 4px per Certified Bench
    borderWidth: 1,
    borderColor: colors.borderDefault,
    overflow: 'hidden',
  },
  gridAssetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.bgCanvas,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  assetSerialText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.5,
  },
  gradeBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  gradeAPlus: {
    backgroundColor: colors.accentSubtle,
    borderColor: colors.accentDefault,
  },
  gradeA: {
    backgroundColor: '#FEF3C7',
    borderColor: '#D97706',
  },
  gradeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
  },
  gradeAPlusText: {
    color: colors.accentDefault,
  },
  gradeAText: {
    color: '#B45309',
  },
  gridImageContainer: {
    width: '100%',
    aspectRatio: 1.15,
    backgroundColor: colors.bgCanvas,
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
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
    backgroundColor: colors.bgCanvas,
    gap: 4,
  },
  phWatermark: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 7,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  gridBatteryBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.cardBg,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  gridBatteryText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.verifiedDefault,
  },
  discountBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: colors.accentDefault,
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
    color: colors.textMuted,
    letterSpacing: 0.4,
  },
  gridTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 16,
  },
  gridSpecs: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.textMuted,
    marginTop: 1,
  },
  hairlineDivider: {
    height: 1,
    backgroundColor: colors.borderHairline,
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
    color: colors.textPrimary,
  },
  comparePrice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  miniActionBtn: {
    width: 28,
    height: 28,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    backgroundColor: colors.cardBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniActionBtnAdded: {
    backgroundColor: colors.accentDefault,
    borderColor: colors.accentDefault,
  },

  // List Card Styles (Full Width 328/358pt)
  listCard: {
    flexDirection: 'row',
    backgroundColor: colors.cardBg,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    overflow: 'hidden',
    padding: spacing.xs + 2,
    gap: spacing.sm,
    alignItems: 'center',
  },
  listThumbContainer: {
    width: 90,
    height: 90,
    borderRadius: radius.xs,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderHairline,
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
    color: colors.verifiedDefault,
  },
  listTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  listSpecs: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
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
    borderColor: colors.accentDefault,
    backgroundColor: colors.cardBg,
  },
  quickCartBtnAdded: {
    backgroundColor: colors.accentDefault,
    borderColor: colors.accentDefault,
  },
  quickCartText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  quickCartTextAdded: {
    color: '#FFFFFF',
  },
});
