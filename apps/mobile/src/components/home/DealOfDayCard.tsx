import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Timer, ArrowRight, BatteryCharging, ShieldCheck } from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

interface DealOfDayCardProps {
  timeLeft: { hours: number; minutes: number; seconds: number };
  onPress: () => void;
}

export default function DealOfDayCard({ timeLeft, onPress }: DealOfDayCardProps) {
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel="Deal of the Day: Apple MacBook Air M1"
    >
      {/* Top Banner Row */}
      <View style={styles.topRow}>
        <View style={styles.dealBadge}>
          <Text style={styles.dealBadgeText}>DEAL OF THE BENCH</Text>
        </View>

        {/* Split-Flap Style Countdown */}
        <View style={styles.countdownRow}>
          <Timer size={13} color={colors.accentDefault} weight="regular" />
          <View style={styles.flapBox}>
            <Text style={styles.flapText}>{pad(timeLeft.hours)}</Text>
          </View>
          <Text style={styles.flapColon}>:</Text>
          <View style={styles.flapBox}>
            <Text style={styles.flapText}>{pad(timeLeft.minutes)}</Text>
          </View>
          <Text style={styles.flapColon}>:</Text>
          <View style={styles.flapBox}>
            <Text style={styles.flapText}>{pad(timeLeft.seconds)}</Text>
          </View>
        </View>
      </View>

      {/* Main Content Body */}
      <View style={styles.bodyRow}>
        {/* Left Info Column */}
        <View style={styles.infoCol}>
          <Text style={styles.serialTag}>SERIAL # LM-M1-0042 • GRADE A+</Text>
          <Text style={styles.productTitle} numberOfLines={2}>
            MacBook Air 13" (M1 / 8GB / 256GB)
          </Text>

          {/* Micro Specs */}
          <View style={styles.specsRow}>
            <View style={styles.specChip}>
              <BatteryCharging size={11} color={colors.verifiedDefault} weight="regular" />
              <Text style={styles.specChipText}>95% BATT HEALTH</Text>
            </View>
            <View style={styles.specChip}>
              <ShieldCheck size={11} color={colors.verifiedDefault} weight="regular" />
              <Text style={styles.specChipText}>6M WARRANTY</Text>
            </View>
          </View>

          {/* Pricing */}
          <View style={styles.priceRow}>
            <Text style={styles.priceMain}>₹48,999</Text>
            <Text style={styles.priceStrike}>₹92,900</Text>
            <View style={styles.saveBadge}>
              <Text style={styles.saveBadgeText}>SAVE 47%</Text>
            </View>
          </View>
        </View>

        {/* Right Thumbnail */}
        <View style={styles.thumbBox}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
            }}
            style={styles.thumbImage}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.thumbWatermark}>
            <Text style={styles.watermarkText}>[ LM-0042 ]</Text>
          </View>
        </View>
      </View>

      {/* Bottom Action Footer */}
      <View style={styles.footerRow}>
        <Text style={styles.footerStock}>Only 3 units left at this rate</Text>
        <View style={styles.ctaRow}>
          <Text style={styles.ctaText}>INSPECT ASSET</Text>
          <ArrowRight size={13} color={colors.accentDefault} weight="bold" />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.sm, // 4px
    borderWidth: 1,
    borderColor: colors.borderDefault,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    backgroundColor: colors.bgCanvas,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  dealBadge: {
    backgroundColor: colors.accentDefault,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
  },
  dealBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  flapBox: {
    backgroundColor: colors.inkBase,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 2,
  },
  flapText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.paperElevated,
  },
  flapColon: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  bodyRow: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.md,
  },
  infoCol: {
    flex: 1,
    gap: 4,
  },
  serialTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '600',
    color: colors.accentDefault,
    letterSpacing: 0.4,
  },
  productTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 20,
  },
  specsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  specChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.verifiedSubtle,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.verifiedDefault,
  },
  specChipText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.verifiedDefault,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  priceMain: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  priceStrike: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  saveBadge: {
    backgroundColor: colors.accentSubtle,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.accentDefault,
  },
  saveBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  thumbBox: {
    width: 100,
    height: 100,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.bgCanvas,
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
    backgroundColor: 'rgba(17, 17, 16, 0.75)',
    paddingVertical: 1,
    alignItems: 'center',
  },
  watermarkText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 7,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    backgroundColor: colors.bgCanvas,
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
  },
  footerStock: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    color: colors.textMuted,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ctaText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.4,
  },
});
