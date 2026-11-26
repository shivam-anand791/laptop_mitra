import { View, Text, StyleSheet } from 'react-native';
import { ShieldCheck, Truck, Lightning, CheckCircle } from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const TICKER_ITEMS = [
  { text: 'Rajesh S. from Bengaluru claimed ThinkPad T480 (Saved ₹45k)', icon: Lightning },
  { text: 'MacBook Pro 14" M1 Pro passed 50-point diagnostic check', icon: CheckCircle },
  { text: '12 Dell Latitudes dispatched to corporate client in Gurugram', icon: Truck },
  { text: 'Order #LM-8842 dispatched via Insured Bluedart Air Courier', icon: ShieldCheck },
];

interface LiveTickerBarProps {
  activeIndex: number;
}

export default function LiveTickerBar({ activeIndex }: LiveTickerBarProps) {
  const current = TICKER_ITEMS[activeIndex % TICKER_ITEMS.length] ?? TICKER_ITEMS[0]!;
  const IconComponent = current.icon;

  return (
    <View style={styles.container}>
      <View style={styles.tag}>
        <View style={styles.pulseDot} />
        <Text style={styles.tagText}>LIVE BENCH</Text>
      </View>
      <View style={styles.contentRow}>
        <IconComponent size={12} color={colors.accentDefault} weight="regular" />
        <Text style={styles.tickerText} numberOfLines={1}>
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
    backgroundColor: colors.cardBg,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentSubtle,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.accentDefault,
  },
  pulseDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.accentDefault,
  },
  tagText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.accentDefault,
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
    fontSize: 9,
    color: colors.textSecondary,
    letterSpacing: 0.2,
  },
});
