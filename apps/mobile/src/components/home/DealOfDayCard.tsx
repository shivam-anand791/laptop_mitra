import { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Image } from 'expo-image';
import { Timer, ArrowRight, BatteryCharging, ShieldCheck } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface DealOfDayCardProps {
  timeLeft: { hours: number; minutes: number; seconds: number };
  onPress: () => void;
}

export default function DealOfDayCard({ timeLeft, onPress }: DealOfDayCardProps) {
  const { colors, isDark } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const pad = (n: number) => String(n).padStart(2, '0');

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
        accessibilityLabel="Deal of the Day: Apple MacBook Air M1"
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
              SERIAL # LM-M1-0042 • GRADE A+
            </Text>
            <Text
              style={[styles.productTitle, { color: colors.textPrimary }]}
              numberOfLines={2}
            >
              MacBook Air 13" (M1 / 8GB / 256GB)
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
                  95% BATT HEALTH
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
                  6M WARRANTY
                </Text>
              </View>
            </View>

            {/* Pricing */}
            <View style={styles.priceRow}>
              <Text style={[styles.priceMain, { color: colors.textPrimary }]}>₹48,999</Text>
              <Text style={[styles.priceStrike, { color: colors.textMuted }]}>₹92,900</Text>
              <View style={[styles.saveBadge, { backgroundColor: colors.accentSubtle }]}>
                <Text style={[styles.saveBadgeText, { color: colors.accentDefault }]}>
                  SAVE 47%
                </Text>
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
            <View
              style={[
                styles.thumbWatermark,
                { backgroundColor: 'rgba(0,0,0,0.65)' },
              ]}
            >
              <Text style={styles.watermarkText}>[ LM-0042 ]</Text>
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
            Only 3 units left at this rate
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
