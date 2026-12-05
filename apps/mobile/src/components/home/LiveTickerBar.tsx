import { View, Text, StyleSheet } from 'react-native';
import { ShieldCheck, Truck, Lightning, CheckCircle } from 'phosphor-react-native';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

const TICKER_ITEMS = [
  { text: '6-Month Comprehensive Doorstep Warranty Included', icon: ShieldCheck, tag: 'WARRANTY' },
  { text: '50-Point Certified Bench Hardware Inspection Pass', icon: CheckCircle, tag: 'CERTIFIED' },
  { text: 'No-Cost EMI Options Available from ₹1,499/mo', icon: Lightning, tag: 'BENCH EMI' },
  { text: 'Free Insured Express Delivery across India (2-4 Days)', icon: Truck, tag: 'DISPATCH' },
];

interface LiveTickerBarProps {
  activeIndex: number;
}

export default function LiveTickerBar({ activeIndex }: LiveTickerBarProps) {
  const { colors } = useTheme();
  const current = TICKER_ITEMS[activeIndex % TICKER_ITEMS.length] ?? TICKER_ITEMS[0]!;
  const IconComponent = current.icon;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.cardBg,
          borderBottomColor: colors.borderHairline,
        },
      ]}
    >
      <View
        style={[
          styles.tag,
          {
            backgroundColor: colors.accentSubtle,
            borderColor: colors.accentDefault,
          },
        ]}
      >
        <View style={[styles.pulseDot, { backgroundColor: colors.accentDefault }]} />
        <Text style={[styles.tagText, { color: colors.accentDefault }]}>{current.tag}</Text>
      </View>
      <View style={styles.contentRow}>
        <IconComponent size={13} color={colors.accentDefault} weight="regular" />
        <Text
          style={[styles.tickerText, { color: colors.textSecondary }]}
          numberOfLines={1}
        >
          {current.text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderBottomWidth: 1,
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tagText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  contentRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tickerText: {
    flex: 1,
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    letterSpacing: 0.2,
  },
});
