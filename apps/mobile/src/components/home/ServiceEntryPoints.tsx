import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Buildings, ArrowsLeftRight, Briefcase, ArrowUpRight } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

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
  const { colors, isDark } = useTheme();

  const handlePress = (callback: () => void) => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // safe fallback
    }
    callback();
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Business & Leasing
        </Text>
        <Text style={[styles.benchTag, { color: colors.textMuted }]}>
          CORPORATE FLEET & LEASING
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.grid}
      >
        {/* Bulk Corporate Quotes */}
        <TouchableOpacity
          style={[
            styles.portalCard,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.borderDefault,
              shadowOpacity: isDark ? 0.35 : 0.06,
            },
          ]}
          onPress={() => handlePress(onCorporatePress)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Corporate Procurement & Fleet Quotes"
        >
          <View style={styles.portalHeader}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: colors.accentSubtle,
                  borderColor: colors.accentBorder,
                },
              ]}
            >
              <Buildings size={16} color={colors.accentDefault} weight="regular" />
            </View>
            <ArrowUpRight size={14} color={colors.textMuted} weight="bold" />
          </View>
          <Text style={[styles.portalTitle, { color: colors.textPrimary }]}>
            Corporate Fleet
          </Text>
          <Text style={[styles.portalSub, { color: colors.textSecondary }]}>
            Batch orders of 5+ units with GST invoicing & SLA
          </Text>
        </TouchableOpacity>

        {/* Exchange for Cash */}
        <TouchableOpacity
          style={[
            styles.portalCard,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.borderDefault,
              shadowOpacity: isDark ? 0.35 : 0.06,
            },
          ]}
          onPress={() => handlePress(onExchangePress)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Laptop Exchange & Buyback Program"
        >
          <View style={styles.portalHeader}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: colors.verifiedSubtle,
                  borderColor: colors.verifiedBorder,
                },
              ]}
            >
              <ArrowsLeftRight size={16} color={colors.verifiedDefault} weight="regular" />
            </View>
            <ArrowUpRight size={14} color={colors.textMuted} weight="bold" />
          </View>
          <Text style={[styles.portalTitle, { color: colors.textPrimary }]}>
            Instant Exchange
          </Text>
          <Text style={[styles.portalSub, { color: colors.textSecondary }]}>
            Trade in older machines for instant bench credit
          </Text>
        </TouchableOpacity>

        {/* Enterprise Leasing */}
        <TouchableOpacity
          style={[
            styles.portalCard,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.borderDefault,
              shadowOpacity: isDark ? 0.35 : 0.06,
            },
          ]}
          onPress={() => handlePress(onLeasingPress)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Enterprise 12 to 36 Month Device Leasing"
        >
          <View style={styles.portalHeader}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: colors.surfaceSubtle,
                  borderColor: colors.borderHairline,
                },
              ]}
            >
              <Briefcase size={16} color={colors.textPrimary} weight="regular" />
            </View>
            <ArrowUpRight size={14} color={colors.textMuted} weight="bold" />
          </View>
          <Text style={[styles.portalTitle, { color: colors.textPrimary }]}>
            12-36M Leasing
          </Text>
          <Text style={[styles.portalSub, { color: colors.textSecondary }]}>
            Zero-capex fleet leasing for funded startups & labs
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xs + 2,
  },
  sectionTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionMono: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  benchTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    letterSpacing: 0.3,
  },
  grid: {
    paddingHorizontal: spacing.lg,
    gap: 12,
    paddingVertical: 2,
  },
  portalCard: {
    width: 176,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  portalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconBox: {
    width: 30,
    height: 30,
    borderRadius: radius.xs,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  portalTitle: {
    fontFamily: typography.fontFamilies.sansBold,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  portalSub: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    lineHeight: 15,
  },
});
