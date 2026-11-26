import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CheckCircle, CaretDown, CaretUp, ShieldCheck, ListChecks } from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const BENCH_DIAGNOSTICS = [
  { item: 'Processor Stress & Thermal Throttling Test', status: 'PASSED (STABLE AT 68°C)' },
  { item: 'Display Panel Pixel Integrity & Backlight Bleed', status: 'ZERO DEFECTS / 100% RGB' },
  { item: 'Battery Health Calibration & Charge Cycle Check', status: 'HEALTH VERIFIED ({">"}80%)' },
  { item: 'Keyboard Key-Travel, Trackpad & Biometrics', status: '100% OPERATIONAL' },
  { item: 'All Physical Ports (USB-C, HDMI, Audio, SD)', status: 'CONTACT BENCH TESTED' },
  { item: 'Enterprise NIST 800-88 Data Sanitization', status: 'CRYPTOGRAPHICALLY WIPED' },
];

interface PDPInspectionAccordionProps {
  description: string;
  specTable: Array<{ label: string; value: string }>;
}

export default function PDPInspectionAccordion({
  description,
  specTable,
}: PDPInspectionAccordionProps) {
  const [openSection, setOpenSection] = useState<'checklist' | 'specs' | 'details'>('checklist');

  const toggle = (section: 'checklist' | 'specs' | 'details') => {
    setOpenSection(openSection === section ? 'checklist' : section);
  };

  return (
    <View style={styles.container}>
      {/* Accordion 1: 50-Point Bench Diagnostic Checklist */}
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.headerRow}
          onPress={() => toggle('checklist')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Toggle 50-point diagnostic inspection checklist"
        >
          <View style={styles.headerLeft}>
            <ShieldCheck size={16} color={colors.verifiedDefault} weight="regular" />
            <Text style={styles.headerTitle}>50-POINT BENCH DIAGNOSTIC REPORT</Text>
          </View>
          {openSection === 'checklist' ? (
            <CaretUp size={14} color={colors.textPrimary} weight="bold" />
          ) : (
            <CaretDown size={14} color={colors.textPrimary} weight="bold" />
          )}
        </TouchableOpacity>

        {openSection === 'checklist' && (
          <View style={styles.body}>
            <Text style={styles.checklistIntro}>
              Every machine on the Certified Bench is evaluated by certified hardware engineers.
            </Text>
            {BENCH_DIAGNOSTICS.map((diag, i) => (
              <View key={i} style={styles.diagRow}>
                <CheckCircle size={13} color={colors.verifiedDefault} weight="fill" />
                <View style={styles.diagCol}>
                  <Text style={styles.diagItem}>{diag.item}</Text>
                  <Text style={styles.diagStatus}>{diag.status}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Accordion 2: Full Spec Table */}
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.headerRow}
          onPress={() => toggle('specs')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Toggle technical specifications table"
        >
          <View style={styles.headerLeft}>
            <ListChecks size={16} color={colors.accentDefault} weight="regular" />
            <Text style={styles.headerTitle}>TECHNICAL SPECIFICATIONS TABLE</Text>
          </View>
          {openSection === 'specs' ? (
            <CaretUp size={14} color={colors.textPrimary} weight="bold" />
          ) : (
            <CaretDown size={14} color={colors.textPrimary} weight="bold" />
          )}
        </TouchableOpacity>

        {openSection === 'specs' && (
          <View style={styles.body}>
            {specTable.map((spec, i) => (
              <View key={i} style={styles.specRow}>
                <Text style={styles.specLabel}>{spec.label}</Text>
                <Text style={styles.specVal}>{spec.value}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Accordion 3: Product Description */}
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.headerRow}
          onPress={() => toggle('details')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Toggle workshop inspection overview"
        >
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>WORKSHOP INSPECTION OVERVIEW</Text>
          </View>
          {openSection === 'details' ? (
            <CaretUp size={14} color={colors.textPrimary} weight="bold" />
          ) : (
            <CaretDown size={14} color={colors.textPrimary} weight="bold" />
          )}
        </TouchableOpacity>

        {openSection === 'details' && (
          <View style={styles.body}>
            <Text style={styles.descText}>{description}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    gap: 8,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.bgCanvas,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.4,
  },
  body: {
    padding: spacing.md,
    backgroundColor: colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    gap: 8,
  },
  checklistIntro: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textMuted,
    lineHeight: 15,
    marginBottom: 4,
  },
  diagRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  diagCol: {
    flex: 1,
    gap: 1,
  },
  diagItem: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  diagStatus: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.verifiedDefault,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  specLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.textMuted,
  },
  specVal: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  descText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
