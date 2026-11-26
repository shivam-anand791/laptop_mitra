import { View, Text, StyleSheet } from 'react-native';
import { ShieldCheck } from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

export default function BenchTrustStrip() {
  return (
    <View style={styles.container}>
      <View style={styles.shieldBox}>
        <ShieldCheck size={14} color={colors.verifiedDefault} weight="regular" />
      </View>
      <View style={styles.textCol}>
        <Text style={styles.trustTitle}>THE CERTIFIED BENCH STANDARD</Text>
        <Text style={styles.trustDetail}>
          50+ Hardware Bench Checks • 6-Month Warranty • 7-Day Doorstep Replacement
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
    backgroundColor: colors.verifiedSubtle,
    borderWidth: 1,
    borderColor: colors.verifiedDefault,
    borderRadius: radius.xs, // 2px
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 10,
  },
  shieldBox: {
    width: 24,
    height: 24,
    borderRadius: radius.xs,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.verifiedDefault,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textCol: {
    flex: 1,
    gap: 1,
  },
  trustTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.verifiedDefault,
    letterSpacing: 0.5,
  },
  trustDetail: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.textPrimary,
    lineHeight: 13,
  },
});
