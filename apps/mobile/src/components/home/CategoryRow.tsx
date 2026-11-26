import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import {
  Briefcase,
  GraduationCap,
  GameController,
  Laptop,
  Sparkle,
  DeviceMobile,
} from 'phosphor-react-native';
import { Category } from '@laptopmitra/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

interface CategoryRowProps {
  categories: Category[];
  selectedCategoryId?: string;
  onSelectCategory: (category: Category) => void;
}

const getPhosphorCategoryIcon = (slugOrName: string) => {
  const s = slugOrName.toLowerCase();
  if (s.includes('business') || s.includes('corp')) return Briefcase;
  if (s.includes('student') || s.includes('budget') || s.includes('school')) return GraduationCap;
  if (s.includes('gaming')) return GameController;
  if (s.includes('apple') || s.includes('macbook')) return DeviceMobile;
  if (s.includes('premium') || s.includes('ultra')) return Sparkle;
  return Laptop;
};

export default function CategoryRow({
  categories,
  selectedCategoryId,
  onSelectCategory,
}: CategoryRowProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionMono}>01. INVENTORY CATEGORIES</Text>
        <Text style={styles.benchTag}>SORTED BY FORM-FACTOR</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          const IconComp = getPhosphorCategoryIcon(cat.slug || cat.name);
          const productCount = (cat as any)._count?.products || 0;

          return (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.chip,
                isSelected && styles.chipSelected,
              ]}
              onPress={() => onSelectCategory(cat)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`${cat.name}, ${productCount} items available`}
            >
              <IconComp
                size={14}
                color={isSelected ? '#FFFFFF' : colors.textPrimary}
                weight={isSelected ? 'regular' : 'light'}
              />
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {cat.name}
              </Text>
              {productCount > 0 && (
                <View style={[styles.countBadge, isSelected && styles.countBadgeSelected]}>
                  <Text style={[styles.countText, isSelected && styles.countTextSelected]}>
                    {productCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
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
  scrollContent: {
    paddingHorizontal: spacing.lg,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: colors.cardBg,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  chipSelected: {
    backgroundColor: colors.accentDefault,
    borderColor: colors.accentDefault,
  },
  chipText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  countBadge: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  countBadgeSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderColor: 'transparent',
  },
  countText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.textMuted,
  },
  countTextSelected: {
    color: '#FFFFFF',
  },
});
