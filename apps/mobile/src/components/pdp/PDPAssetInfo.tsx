import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BatteryCharging, CreditCard, ShieldCheck } from 'phosphor-react-native';
import { CERTIFIED_BENCH_TRUST } from '@laptopmitra/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface PDPAssetInfoProps {
  serialCode: string;
  grade: string;
  batteryHealth: string;
  cycleCount?: number | undefined;
  title: string;
  subtitle: string;
  price: number;
  compareAtPrice?: number | null | undefined;
  discountPercent?: number | undefined;
  onViewEmiPlans: () => void;
}

export default function PDPAssetInfo({
  serialCode: _serialCode,
  grade,
  batteryHealth,
  cycleCount = 142,
  title,
  subtitle,
  price,
  compareAtPrice,
  discountPercent,
  onViewEmiPlans,
}: PDPAssetInfoProps) {
  const { colors, isDark } = useTheme();
  const formatPrice = (p: number) => `₹${Math.round(p).toLocaleString('en-IN')}`;
  const isGradeAPlus = grade.toUpperCase().includes('A+');

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.borderDefault,
        },
      ]}
    >
      {/* Top Asset & Grade Row */}
      <View style={styles.assetRow}>
        <View
          style={[
            styles.serialBox,
            {
              backgroundColor: isDark ? '#232725' : '#F7F6F3',
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : colors.borderHairline,
            },
          ]}
        >
          <Text style={[styles.serialText, { color: colors.accentDefault }]}>
            CERTIFIED REFURBISHED • {CERTIFIED_BENCH_TRUST.benchCheckCount}-POINT PASS
          </Text>
        </View>

        <View style={[styles.gradeStamp, isGradeAPlus ? styles.gradeAPlus : styles.gradeA]}>
          <Text style={[styles.gradeStampText, isGradeAPlus ? styles.gradeAPlusText : styles.gradeAText]}>
            GRADE {grade.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Battery Health Readout */}
      <View
        style={[
          styles.batteryHealthMeter,
          {
            backgroundColor: isDark ? 'rgba(16,185,129,0.12)' : colors.verifiedSubtle,
            borderColor: colors.verifiedDefault,
          },
        ]}
      >
        <View style={styles.batteryIconWrap}>
          <BatteryCharging size={14} color={colors.verifiedDefault} weight="regular" />
        </View>
        <Text style={[styles.batteryText, { color: colors.verifiedDefault }]}>
          {batteryHealth} CERTIFIED BATTERY HEALTH ({cycleCount} CYCLES)
        </Text>
      </View>

      {/* Title & Subtitle */}
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>

      {/* Price & Savings Row */}
      <View style={styles.priceRow}>
        <Text style={[styles.mainPrice, { color: colors.textPrimary }]}>{formatPrice(price)}</Text>
        {compareAtPrice && compareAtPrice > price && (
          <Text style={[styles.comparePrice, { color: colors.textMuted }]}>{formatPrice(compareAtPrice)}</Text>
        )}
        {discountPercent !== undefined && discountPercent > 0 && (
          <View style={[styles.saveBadge, { backgroundColor: colors.accentSubtle, borderColor: colors.accentDefault }]}>
            <Text style={[styles.saveBadgeText, { color: colors.accentDefault }]}>SAVE {discountPercent}%</Text>
          </View>
        )}
      </View>

      {/* Low-Cost EMI Strip */}
      <View
        style={[
          styles.emiStrip,
          {
            backgroundColor: isDark ? '#222624' : colors.bgCanvas,
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.borderHairline,
          },
        ]}
      >
        <View style={styles.emiLeft}>
          <CreditCard size={14} color={colors.accentDefault} weight="light" />
          <Text style={[styles.emiText, { color: colors.textSecondary }]}>
            No-Cost EMI from <Text style={[styles.emiHighlight, { color: colors.textPrimary }]}>₹{Math.round(price / 12).toLocaleString('en-IN')}/mo</Text>
          </Text>
        </View>
        <TouchableOpacity
          onPress={onViewEmiPlans}
          activeOpacity={0.8}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="View EMI plans"
        >
          <Text style={[styles.emiLink, { color: colors.accentDefault }]}>VIEW PLANS →</Text>
        </TouchableOpacity>
      </View>

      {/* Warranty Micro Tag */}
      <View style={styles.warrantyRow}>
        <ShieldCheck size={13} color={colors.verifiedDefault} weight="regular" />
        <Text style={[styles.warrantyText, { color: colors.verifiedDefault }]}>
          Backed by {CERTIFIED_BENCH_TRUST.warrantyMonths}-Month Comprehensive Doorstep Warranty & {CERTIFIED_BENCH_TRUST.returnWindowDays}-Day Returns
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.cardBg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    gap: 8,
  },
  assetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serialBox: {
    backgroundColor: colors.bgCanvas,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  serialText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.5,
  },
  gradeStamp: {
    paddingHorizontal: 7,
    paddingVertical: 2,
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
  gradeStampText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  gradeAPlusText: {
    color: colors.accentDefault,
  },
  gradeAText: {
    color: '#B45309',
  },
  batteryHealthMeter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.verifiedSubtle,
    borderWidth: 1,
    borderColor: colors.verifiedDefault,
    borderRadius: radius.xs,
    paddingHorizontal: 8,
    paddingVertical: 5,
    gap: 6,
    marginTop: 2,
  },
  batteryIconWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  batteryText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.verifiedDefault,
    letterSpacing: 0.3,
  },
  title: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 26,
    marginTop: 4,
  },
  subtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  mainPrice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  comparePrice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  saveBadge: {
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
  },
  saveBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  emiStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    borderRadius: radius.xs,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 4,
  },
  emiLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emiText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
  },
  emiHighlight: {
    fontFamily: typography.fontFamilies.mono,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emiLink: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.3,
  },
  warrantyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  warrantyText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.verifiedDefault,
  },
});
