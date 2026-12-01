import { View, Text, StyleSheet } from 'react-native';
import { Cpu, HardDrives, DeviceMobile, Monitor } from 'phosphor-react-native';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface PDPSpecGridProps {
  processor?: string | undefined;
  ram?: string | undefined;
  storage?: string | undefined;
  display?: string | undefined;
}

export default function PDPSpecGrid({
  processor = 'Intel Core i7 13th Gen',
  ram = '16GB DDR5',
  storage = '512GB NVMe SSD',
  display = '14" FHD IPS Anti-Glare',
}: PDPSpecGridProps) {
  const { colors, isDark } = useTheme();
  const specs = [
    { label: 'PROCESSOR', value: processor, icon: Cpu },
    { label: 'RAM / MEMORY', value: ram, icon: DeviceMobile },
    { label: 'FAST STORAGE', value: storage, icon: HardDrives },
    { label: 'DISPLAY PANEL', value: display, icon: Monitor },
  ];

  const cardBg = isDark ? '#1A1D1C' : '#FFFFFF';
  const borderCol = isDark ? 'rgba(255,255,255,0.08)' : colors.borderDefault;

  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Key Specifications</Text>
      
      <View style={styles.grid}>
        {specs.map((item, i) => {
          const IconComp = item.icon;
          return (
            <View key={i} style={[styles.card, { backgroundColor: cardBg, borderColor: borderCol }]}>
              <View style={styles.cardHeader}>
                <IconComp size={15} color={colors.accentDefault} weight="light" />
                <Text style={[styles.specLabel, { color: colors.textMuted }]}>{item.label}</Text>
              </View>
              <Text style={[styles.specValue, { color: colors.textPrimary }]} numberOfLines={2}>
                {item.value}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  sectionTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: spacing.xs + 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  card: {
    width: '48.5%',
    borderRadius: radius.xs,
    borderWidth: 1,
    padding: spacing.sm,
    gap: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  specLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  specValue: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
});
