import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShieldCheck, TrendUp, CheckCircle, ChatCircleDots } from 'phosphor-react-native';
import { BUYBACK_POLICY } from '@laptopmitra/types';
import { colors, radii, shadows, spacing, typography } from '../../theme/tokens';
import { WHATSAPP_NUMBER } from '../../config';

export default function BuybackGuaranteeScreen() {
  const insets = useSafeAreaInsets();
  const { title, subtitle, tiers, note, eligibility, deductions, howToClaim } = BUYBACK_POLICY;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Editorial Header */}
      <View style={styles.header}>
        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <ShieldCheck size={13} color={colors.verifiedDefault} weight="bold" />
            <Text style={styles.badgeText}>ASSURED VALUE COVENANT</Text>
          </View>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
      >
        {/* Assured Value Schedule Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <TrendUp size={16} color={colors.accentDefault} weight="bold" />
            <Text style={styles.cardTitle}>ASSURED BUYBACK SCHEDULE</Text>
          </View>

          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCol, styles.colPeriod, styles.headerText]}>Period</Text>
              <Text style={[styles.tableCol, styles.colPercent, styles.headerText]}>Value (%)</Text>
              <Text style={[styles.tableCol, styles.colExample, styles.headerText]}>Basis (₹30k)</Text>
            </View>

            {tiers.map((tier, idx) => (
              <View
                key={tier.period}
                style={[styles.tableRow, idx % 2 === 0 && styles.rowAlt]}
              >
                <Text style={[styles.tableCol, styles.colPeriod, styles.rowPeriod]}>{tier.period}</Text>
                <Text style={[styles.tableCol, styles.colPercent, styles.rowPercent]}>{tier.percentage}%</Text>
                <Text style={[styles.tableCol, styles.colExample, styles.rowExample]}>
                  {tier.example.replace(' on ₹30,000 laptop', '')}
                </Text>
              </View>
            ))}
          </View>

          <Text style={styles.noteText}>{note}</Text>
        </View>

        {/* 1. Eligibility Criteria */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. ELIGIBILITY CRITERIA</Text>
          {eligibility.map((item, idx) => (
            <View key={idx} style={styles.bulletItem}>
              <CheckCircle size={15} color={colors.verifiedDefault} weight="bold" style={{ marginTop: 2 }} />
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* 2. Condition & Deductions */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. HARDWARE CONDITION & DEDUCTIONS</Text>
          <Text style={styles.sectionDesc}>
            Assured valuation assumes hardware passes physical diagnostics in standard working condition:
          </Text>

          <View style={styles.deductionBox}>
            <Text style={styles.deductionTitle}>Functional Issues</Text>
            <Text style={styles.deductionDesc}>{deductions.functional}</Text>
          </View>

          <View style={styles.deductionBox}>
            <Text style={styles.deductionTitle}>Physical Damage</Text>
            <Text style={styles.deductionDesc}>{deductions.physical}</Text>
          </View>

          <View style={styles.deductionBox}>
            <Text style={styles.deductionTitle}>Accessories</Text>
            <Text style={styles.deductionDesc}>{deductions.accessories}</Text>
          </View>
        </View>

        {/* 3. How to Claim */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. REDEMPTION WORKFLOW</Text>
          {howToClaim.map((step, idx) => (
            <View key={idx} style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{String(idx + 1).padStart(2, '0')}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Support CTA */}
        <View style={styles.supportCard}>
          <Text style={styles.supportTitle}>Direct Buyback Desk</Text>
          <Text style={styles.supportDesc}>
            Hardware specialists provide instant valuation confirmations and scheduled doorstep pickup.
          </Text>
          <TouchableOpacity
            style={styles.whatsAppButton}
            onPress={() =>
              Linking.openURL(
                `https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20LaptopMitra,%20I%20have%20questions%20about%20the%20Buyback%20Guarantee.`,
              )
            }
            activeOpacity={0.85}
          >
            <ChatCircleDots size={16} color={colors.paperWhite} weight="bold" />
            <Text style={styles.whatsAppButtonText}>CHAT WITH BUYBACK DESK</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  header: {
    backgroundColor: colors.paperCard,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 118, 110, 0.08)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: 'rgba(15, 118, 110, 0.25)',
  },
  badgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.verifiedDefault,
    letterSpacing: 0.5,
  },
  title: {
    fontFamily: typography.fontFamilies.display,
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  subtitle: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    marginTop: 4,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  table: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: colors.pageBg,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  tableCol: {
    fontSize: 11,
  },
  colPeriod: {
    flex: 1.4,
  },
  colPercent: {
    flex: 1,
    textAlign: 'center',
  },
  colExample: {
    flex: 1.2,
    textAlign: 'right',
  },
  headerText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: spacing.xs + 3,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorderLight,
  },
  rowAlt: {
    backgroundColor: 'rgba(0, 0, 0, 0.015)',
  },
  rowPeriod: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  rowPercent: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  rowExample: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  noteText: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.sm,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  sectionTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    letterSpacing: 0.5,
  },
  sectionDesc: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    lineHeight: 18,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs + 2,
    marginBottom: spacing.xs + 2,
  },
  bulletText: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 12,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 18,
  },
  deductionBox: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.sm,
    padding: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: spacing.xs + 2,
  },
  deductionTitle: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  deductionDesc: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  stepNumber: {
    width: 22,
    height: 22,
    borderRadius: radii.sm,
    backgroundColor: colors.pageBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  stepNumberText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  stepText: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 12,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 18,
  },
  supportCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    gap: spacing.sm,
  },
  supportTitle: {
    fontFamily: typography.fontFamilies.display,
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  supportDesc: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
  whatsAppButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.inkDark,
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: radii.sm,
    marginTop: 4,
  },
  whatsAppButtonText: {
    fontFamily: typography.fontFamilies.mono,
    color: colors.paperWhite,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
