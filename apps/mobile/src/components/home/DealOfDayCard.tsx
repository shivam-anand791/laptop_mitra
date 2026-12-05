import { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Image } from 'expo-image';
import { Timer, ArrowRight, BatteryCharging, ShieldCheck, Cpu } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';
import { CERTIFIED_BENCH_TRUST, Product } from '@laptopmitra/types';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface DealOfDayCardProps {
  product?: Product | null;
  isLoading?: boolean;
  timeLeft: { hours: number; minutes: number; seconds: number };
  onPress: () => void;
}

export default function DealOfDayCard({
  product,
  isLoading = false,
  timeLeft,
  onPress,
}: DealOfDayCardProps) {
  const { colors, isDark } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const pad = (n: number) => String(n).padStart(2, '0');

  if (isLoading && !product) {
    return (
      <View
        style={[
          styles.card,
          styles.loadingCard,
          {
            backgroundColor: colors.cardBg,
            borderColor: colors.borderDefault,
          },
        ]}
      >
        <View style={[styles.skeletonBar, { width: '40%', height: 14, backgroundColor: colors.surfaceSubtle }]} />
        <View style={[styles.skeletonBar, { width: '75%', height: 18, backgroundColor: colors.surfaceSubtle }]} />
        <View style={[styles.skeletonBar, { width: '55%', height: 14, backgroundColor: colors.surfaceSubtle }]} />
      </View>
    );
  }

  if (!product) {
    return null;
  }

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

  const handlePress = () => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // safe fallback
    }
    onPress();
  };

  const priceNum = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
  const compareNum = product.compareAtPrice
    ? typeof product.compareAtPrice === 'string'
      ? parseFloat(product.compareAtPrice)
      : product.compareAtPrice
    : null;
  const hasDiscount = compareNum !== null && compareNum > priceNum;
  const discountPercent = hasDiscount
    ? Math.round(((compareNum! - priceNum) / compareNum!) * 100)
    : 0;
  const formatPrice = (val: number) => `₹${Math.round(val).toLocaleString('en-IN')}`;

  const meta = (product.metadata as Record<string, unknown>) || {};
  const grade = String(meta.grade || 'A+').toUpperCase();
  const batteryHealth = String(meta.batteryHealth || '94%');
  const serialTag = product.sku ? product.sku.toUpperCase() : product.id.slice(0, 8).toUpperCase();
  const primaryImage = product.images?.find((img) => img.isPrimary) ?? product.images?.[0];
  const stockCount = typeof product.stock === 'number' ? product.stock : 0;
  const stockCopy =
    stockCount > 0 && stockCount <= 5
      ? `Only ${stockCount} ${stockCount === 1 ? 'unit' : 'units'} left at this rate`
      : stockCount > 5
        ? 'In stock • Ready for express dispatch'
        : 'Limited bench allocation';

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.card,
          {
            backgroundColor: colors.cardBg,
            borderColor: colors.borderDefault,
            shadowOpacity: isDark ? 0.4 : 0.08,
          },
        ]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={`Deal of the Day: ${product.name}`}
      >
        {/* Top Banner Row */}
        <View
          style={[
            styles.topRow,
            {
              backgroundColor: colors.surfaceSubtle,
              borderBottomColor: colors.borderHairline,
            },
          ]}
        >
          <View style={[styles.dealBadge, { backgroundColor: colors.accentDefault }]}>
            <Text style={styles.dealBadgeText}>DEAL OF THE DAY</Text>
          </View>

          {/* Split-Flap Style Countdown */}
          <View style={styles.countdownRow}>
            <Timer size={13} color={colors.accentDefault} weight="regular" />
            <View
              style={[
                styles.flapBox,
                {
                  backgroundColor: colors.cardBg,
                  borderColor: colors.borderHairline,
                },
              ]}
            >
              <Text style={[styles.flapText, { color: colors.textPrimary }]}>
                {pad(timeLeft.hours)}
              </Text>
            </View>
            <Text style={[styles.flapColon, { color: colors.textMuted }]}>:</Text>
            <View
              style={[
                styles.flapBox,
                {
                  backgroundColor: colors.cardBg,
                  borderColor: colors.borderHairline,
                },
              ]}
            >
              <Text style={[styles.flapText, { color: colors.textPrimary }]}>
                {pad(timeLeft.minutes)}
              </Text>
            </View>
            <Text style={[styles.flapColon, { color: colors.textMuted }]}>:</Text>
            <View
              style={[
                styles.flapBox,
                {
                  backgroundColor: colors.cardBg,
                  borderColor: colors.borderHairline,
                },
              ]}
            >
              <Text style={[styles.flapText, { color: colors.textPrimary }]}>
                {pad(timeLeft.seconds)}
              </Text>
            </View>
          </View>
        </View>

        {/* Main Content Body */}
        <View style={styles.bodyRow}>
          {/* Left Info Column */}
          <View style={styles.infoCol}>
            <Text style={[styles.serialTag, { color: colors.accentDefault }]}>
              SKU # {serialTag} • GRADE {grade}
            </Text>
            <Text
              style={[styles.productTitle, { color: colors.textPrimary }]}
              numberOfLines={2}
            >
              {product.name}
            </Text>

            {/* Micro Specs */}
            <View style={styles.specsRow}>
              <View
                style={[
                  styles.specChip,
                  {
                    backgroundColor: colors.verifiedSubtle,
                    borderColor: colors.verifiedBorder,
                  },
                ]}
              >
                <BatteryCharging size={11} color={colors.verifiedDefault} weight="regular" />
                <Text style={[styles.specChipText, { color: colors.verifiedDefault }]}>
                  {batteryHealth} BATT
                </Text>
              </View>
              <View
                style={[
                  styles.specChip,
                  {
                    backgroundColor: colors.verifiedSubtle,
                    borderColor: colors.verifiedBorder,
                  },
                ]}
              >
                <ShieldCheck size={11} color={colors.verifiedDefault} weight="regular" />
                <Text style={[styles.specChipText, { color: colors.verifiedDefault }]}>
                  {CERTIFIED_BENCH_TRUST.warrantyMonths}M WARRANTY
                </Text>
              </View>
            </View>

            {/* Pricing */}
            <View style={styles.priceRow}>
              <Text style={[styles.priceMain, { color: colors.textPrimary }]}>
                {formatPrice(priceNum)}
              </Text>
              {hasDiscount && (
                <>
                  <Text style={[styles.priceStrike, { color: colors.textMuted }]}>
                    {formatPrice(compareNum!)}
                  </Text>
                  {discountPercent > 0 && (
                    <View style={[styles.saveBadge, { backgroundColor: colors.accentSubtle }]}>
                      <Text style={[styles.saveBadgeText, { color: colors.accentDefault }]}>
                        SAVE {discountPercent}%
                      </Text>
                    </View>
                  )}
                </>
              )}
            </View>
          </View>

          {/* Right Thumbnail */}
          <View
            style={[
              styles.thumbBox,
              { backgroundColor: isDark ? '#252420' : '#F2EFE9' },
            ]}
          >
            {primaryImage ? (
              <Image
                source={{ uri: primaryImage.url }}
                style={styles.thumbImage}
                contentFit="contain"
                transition={200}
              />
            ) : (
              <Cpu size={28} color={colors.textMuted} weight="light" />
            )}
            <View
              style={[
                styles.thumbWatermark,
                { backgroundColor: 'rgba(0,0,0,0.65)' },
              ]}
            >
              <Text style={styles.watermarkText}>[ {serialTag} ]</Text>
            </View>
          </View>
        </View>

        {/* Bottom Action Footer */}
        <View
          style={[
            styles.footerRow,
            {
              backgroundColor: colors.surfaceSubtle,
              borderTopColor: colors.borderHairline,
            },
          ]}
        >
          <Text style={[styles.footerStock, { color: colors.textMuted }]}>
            {stockCopy}
          </Text>
          <View style={styles.ctaRow}>
            <Text style={[styles.ctaText, { color: colors.accentDefault }]}>
              INSPECT ASSET
            </Text>
            <ArrowRight size={13} color={colors.accentDefault} weight="bold" />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    borderWidth: 1,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  loadingCard: {
    padding: spacing.md,
    gap: 10,
    minHeight: 150,
    justifyContent: 'center',
  },
  skeletonBar: {
    borderRadius: radius.xs,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderBottomWidth: 1,
  },
  dealBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs,
  },
  dealBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  flapBox: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
    minWidth: 22,
    alignItems: 'center',
  },
  flapText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  flapColon: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  bodyRow: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: 12,
  },
  infoCol: {
    flex: 1,
    gap: 4,
  },
  serialTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  productTitle: {
    fontFamily: typography.fontFamilies.sansBold,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  specsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
    flexWrap: 'wrap',
  },
  specChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  specChipText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  priceMain: {
    fontFamily: typography.fontFamilies.monoBold,
    fontSize: 18,
    fontWeight: '800',
  },
  priceStrike: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    textDecorationLine: 'line-through',
  },
  saveBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: radius.xs,
  },
  saveBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  thumbBox: {
    width: 95,
    height: 95,
    borderRadius: radius.md,
    padding: 6,
    paddingBottom: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbWatermark: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 2,
    alignItems: 'center',
  },
  watermarkText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderTopWidth: 1,
  },
  footerStock: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ctaText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
