import { View, Text, StyleSheet } from 'react-native';
import { Cpu, HardDrives, DeviceMobile, Monitor } from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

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
  const specs = [
    { label: 'PROCESSOR', value: processor, icon: Cpu },
    { label: 'RAM / MEMORY', value: ram, icon: DeviceMobile },
    { label: 'FAST STORAGE', value: storage, icon: HardDrives },
    { label: 'DISPLAY PANEL', value: display, icon: Monitor },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.sectionMono}>02. HARDWARE BENCH SPECIFICATIONS</Text>
      
      <View style={styles.grid}>
        {specs.map((item, i) => {
          const IconComp = item.icon;
          return (
            <View key={i} style={styles.card}>
              <View style={styles.cardHeader}>
                <IconComp size={15} color={colors.accentDefault} weight="light" />
                <Text style={styles.specLabel}>{item.label}</Text>
              </View>
              <Text style={styles.specValue} numberOfLines={2}>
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
  sectionMono: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.5,
    marginBottom: spacing.xs + 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  card: {
    width: '48.5%',
    backgroundColor: colors.cardBg,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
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
    color: colors.textMuted,
    letterSpacing: 0.4,
  },
  specValue: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 16,
  },
});
