import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { ShieldCheck } from 'phosphor-react-native';
import { CERTIFIED_BENCH_TRUST } from '@laptopmitra/types';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export interface TrustStripProps {
  style?: StyleProp<ViewStyle>;
}

export default function TrustStrip({ style }: TrustStripProps) {
  const { colors, isDark } = useTheme();
  const { benchCheckCount, warrantyMonths, returnWindowDays } = CERTIFIED_BENCH_TRUST;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.verifiedSubtle,
          borderColor: colors.verifiedBorder,
          shadowOpacity: isDark ? 0.3 : 0.05,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.shieldBox,
          {
            backgroundColor: colors.cardBg,
            borderColor: colors.verifiedBorder,
          },
        ]}
      >
        <ShieldCheck size={14} color={colors.verifiedDefault} weight="bold" />
      </View>
      <View style={styles.textCol}>
        <Text style={[styles.trustTitle, { color: colors.verifiedDefault }]}>
          THE CERTIFIED BENCH STANDARD
        </Text>
        <Text style={[styles.trustDetail, { color: colors.textPrimary }]}>
          {benchCheckCount}+ Hardware Bench Checks • {warrantyMonths}-Month Warranty • {returnWindowDays}-Day Doorstep Replacement
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    gap: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 1,
  },
  shieldBox: {
    width: 28,
    height: 28,
    borderRadius: radius.xs,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  trustTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  trustDetail: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    lineHeight: 14,
  },
});
