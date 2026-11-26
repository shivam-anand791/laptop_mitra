import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { ShieldCheck, X, Clock, ArrowRight, Info } from 'phosphor-react-native';
import { BUYBACK_POLICY } from '@laptopmitra/types';
import { colors, radii, shadows, spacing, typography } from '../theme/tokens';
import { formatIndianRupees } from '../utils/account-helpers';

interface BuybackCalculatorModalProps {
  visible: boolean;
  onClose: () => void;
  productPrice: number;
  productName: string;
  onViewFullPolicy?: () => void;
}

export default function BuybackCalculatorModal({
  visible,
  onClose,
  productPrice,
  productName,
  onViewFullPolicy,
}: BuybackCalculatorModalProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const tiers = BUYBACK_POLICY.tiers.map((tier) => {
    const estimatedValue = Math.round((productPrice * tier.percentage) / 100);
    return {
      ...tier,
      estimatedValue,
    };
  });

  const selectedTier = (tiers[selectedIndex] ?? tiers[0])!;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.modalContent}>
          {/* Top Drag Handle */}
          <View style={styles.handleBar} />

          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <View style={styles.badgeRow}>
                <ShieldCheck size={12} color={colors.verifiedDefault} weight="bold" />
                <Text style={styles.badgeText}>ASSURED LIQUIDITY COVENANT</Text>
              </View>
              <Text style={styles.title}>Guaranteed Buyback</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {productName}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={18} color={colors.textSecondary} weight="bold" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {/* Live Calculated Payout Highlight */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>
                {"ASSURED MINIMUM PAYOUT // " + selectedTier.period.toUpperCase()}
              </Text>
              <Text style={styles.summaryAmount}>
                {formatIndianRupees(selectedTier.estimatedValue)}
              </Text>
              <View style={styles.percentBadge}>
                <Text style={styles.percentBadgeText}>
                  {selectedTier.percentage}% Guaranteed Residual Value
                </Text>
              </View>
              <Text style={styles.summaryNote}>
                Guaranteed against purchase basis {formatIndianRupees(Math.round(productPrice))}
              </Text>
            </View>

            {/* Horizontal Scrolling Tenure Selector */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionLabel}>CHOOSE RETURN TENURE</Text>
                <View style={styles.clockRow}>
                  <Clock size={13} color={colors.textSecondary} weight="regular" />
                  <Text style={styles.clockText}>{selectedTier.period}</Text>
                </View>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tenureScroll}
              >
                {tiers.map((tier, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <TouchableOpacity
                      key={tier.period}
                      style={[
                        styles.tenureChip,
                        isSelected && styles.tenureChipActive,
                      ]}
                      onPress={() => setSelectedIndex(idx)}
                      activeOpacity={0.75}
                    >
                      <Text style={[styles.tenurePeriod, isSelected && styles.tenurePeriodActive]}>
                        {tier.period}
                      </Text>
                      <Text style={[styles.tenureValue, isSelected && styles.tenureValueActive]}>
                        {tier.percentage}%
                      </Text>
                      <Text style={[styles.tenureEstimate, isSelected && styles.tenureEstimateActive]}>
                        ₹{Math.round(tier.estimatedValue / 1000)}k
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* Schedule Table Summary */}
            <View style={styles.scheduleCard}>
              <Text style={styles.scheduleTitle}>BUYBACK VALUATION SCHEDULE</Text>
              <View style={styles.scheduleTable}>
                {tiers.map((tier, idx) => {
                  const isCurrent = idx === selectedIndex;
                  return (
                    <View
                      key={tier.period}
                      style={[
                        styles.scheduleRow,
                        idx < tiers.length - 1 && styles.scheduleRowBorder,
                        isCurrent && styles.scheduleRowCurrent,
                      ]}
                    >
                      <View style={styles.periodCol}>
                        {isCurrent && <View style={styles.currentDot} />}
                        <Text style={[styles.tablePeriodText, isCurrent && styles.tableTextBold]}>
                          {tier.period}
                        </Text>
                      </View>
                      <Text style={[styles.tablePercentText, isCurrent && styles.tablePercentBold]}>
                        {tier.percentage}%
                      </Text>
                      <Text style={[styles.tableValueText, isCurrent && styles.tableValueBold]}>
                        {formatIndianRupees(tier.estimatedValue)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Condition Check */}
            <View style={styles.conditionsBox}>
              <Info size={16} color={colors.verifiedDefault} weight="bold" />
              <Text style={styles.conditionsText}>
                {BUYBACK_POLICY.eligibility[0] || 'Device must power on with intact screen and working keyboard/trackpad.'}
              </Text>
            </View>

            {/* Complete Policy Link */}
            {onViewFullPolicy && (
              <TouchableOpacity
                style={styles.policyLink}
                onPress={() => {
                  onClose();
                  onViewFullPolicy();
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.policyLinkText}>Read Complete Buyback Policy & Covenant Terms</Text>
                <ArrowRight size={14} color={colors.textPrimary} weight="bold" />
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 17, 16, 0.65)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: colors.cardBg,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    maxHeight: Dimensions.get('window').height * 0.82,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadows.lg,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.cardBorder,
    alignSelf: 'center',
    marginVertical: spacing.xs + 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 118, 110, 0.08)',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 2,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: 'rgba(15, 118, 110, 0.25)',
    marginBottom: 4,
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
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  scrollBody: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  summaryCard: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.md,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...shadows.sm,
  },
  summaryLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.8,
  },
  summaryAmount: {
    fontFamily: typography.fontFamilies.display,
    fontSize: 30,
    fontWeight: '700',
    color: colors.textPrimary,
    marginVertical: 4,
  },
  percentBadge: {
    backgroundColor: 'rgba(15, 118, 110, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(15, 118, 110, 0.3)',
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
    borderRadius: radii.sm,
    marginBottom: spacing.xs,
  },
  percentBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.verifiedDefault,
  },
  summaryNote: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  section: {
    gap: spacing.xs + 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sectionLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  clockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  clockText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  tenureScroll: {
    gap: spacing.xs + 2,
    paddingVertical: 4,
  },
  tenureChip: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    minWidth: 84,
  },
  tenureChipActive: {
    backgroundColor: colors.cardBg,
    borderColor: colors.inkDark,
    borderWidth: 1.5,
    ...shadows.sm,
  },
  tenurePeriod: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tenurePeriodActive: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
  tenureValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginVertical: 2,
  },
  tenureValueActive: {
    color: colors.accentDefault,
  },
  tenureEstimate: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tenureEstimateActive: {
    color: colors.verifiedDefault,
    fontWeight: '700',
  },
  scheduleCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.md,
    ...shadows.sm,
  },
  scheduleTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    letterSpacing: 0.5,
  },
  scheduleTable: {
    gap: 0,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 7,
    paddingHorizontal: spacing.xs,
  },
  scheduleRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorderLight,
  },
  scheduleRowCurrent: {
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: radii.sm,
  },
  periodCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1.2,
  },
  currentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accentDefault,
  },
  tablePeriodText: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  tablePercentText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 0.8,
    textAlign: 'center',
  },
  tableValueText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    flex: 1,
    textAlign: 'right',
  },
  tableTextBold: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  tablePercentBold: {
    fontWeight: '700',
    color: colors.accentDefault,
  },
  tableValueBold: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  conditionsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.pageBg,
    borderRadius: radii.sm,
    padding: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  conditionsText: {
    flex: 1,
    fontFamily: typography.fontFamilies.body,
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  policyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
  },
  policyLinkText: {
    fontFamily: typography.fontFamilies.body,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});
