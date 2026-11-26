import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Buildings, ArrowsLeftRight, Briefcase, ArrowUpRight } from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

interface ServiceEntryPointsProps {
  onCorporatePress: () => void;
  onExchangePress: () => void;
  onLeasingPress: () => void;
}

export default function ServiceEntryPoints({
  onCorporatePress,
  onExchangePress,
  onLeasingPress,
}: ServiceEntryPointsProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionMono}>03. WORKSHOP ENTERPRISE PORTALS</Text>
        <Text style={styles.benchTag}>INSTITUTIONAL & BULK</Text>
      </View>

      <View style={styles.grid}>
        {/* Bulk Corporate Quotes */}
        <TouchableOpacity
          style={styles.portalCard}
          onPress={onCorporatePress}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Corporate Procurement & Fleet Quotes"
        >
          <View style={styles.portalHeader}>
            <View style={styles.iconBox}>
              <Buildings size={16} color={colors.accentDefault} weight="light" />
            </View>
            <ArrowUpRight size={14} color={colors.textMuted} weight="bold" />
          </View>
          <Text style={styles.portalTitle}>Corporate Fleet</Text>
          <Text style={styles.portalSub}>Batch orders of 5+ units with GST invoicing & SLA</Text>
        </TouchableOpacity>

        {/* Exchange for Cash */}
        <TouchableOpacity
          style={styles.portalCard}
          onPress={onExchangePress}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Laptop Exchange & Buyback Program"
        >
          <View style={styles.portalHeader}>
            <View style={styles.iconBox}>
              <ArrowsLeftRight size={16} color={colors.verifiedDefault} weight="light" />
            </View>
            <ArrowUpRight size={14} color={colors.textMuted} weight="bold" />
          </View>
          <Text style={styles.portalTitle}>Instant Exchange</Text>
          <Text style={styles.portalSub}>Trade in older machines for instant bench credit</Text>
        </TouchableOpacity>

        {/* Enterprise Leasing */}
        <TouchableOpacity
          style={styles.portalCard}
          onPress={onLeasingPress}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Enterprise 12 to 36 Month Device Leasing"
        >
          <View style={styles.portalHeader}>
            <View style={styles.iconBox}>
              <Briefcase size={16} color={colors.textPrimary} weight="light" />
            </View>
            <ArrowUpRight size={14} color={colors.textMuted} weight="bold" />
          </View>
          <Text style={styles.portalTitle}>12-36M Leasing</Text>
          <Text style={styles.portalSub}>Zero-capex fleet leasing for funded startups & labs</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs + 2,
  },
  sectionMono: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.5,
  },
  benchTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    color: colors.textMuted,
    letterSpacing: 0.3,
  },
  grid: {
    flexDirection: 'row',
    gap: 8,
  },
  portalCard: {
    flex: 1,
    backgroundColor: colors.cardBg,
    borderRadius: radius.xs, // 2px
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.sm,
    gap: 3,
  },
  portalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: radius.xs,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    justifyContent: 'center',
    alignItems: 'center',
  },
  portalTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  portalSub: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 9,
    color: colors.textMuted,
    lineHeight: 12,
  },
});
