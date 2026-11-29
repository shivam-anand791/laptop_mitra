import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import {
  Briefcase,
  GraduationCap,
  GameController,
  Laptop,
  Sparkle,
  DeviceMobile,
} from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';
import { Category } from '@laptopmitra/types';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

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
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionMono, { color: colors.accentDefault }]}>
          01. INVENTORY CATEGORIES
        </Text>
        <Text style={[styles.benchTag, { color: colors.textMuted }]}>
          SORTED BY FORM-FACTOR
        </Text>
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
                {
                  backgroundColor: isSelected ? colors.accentDefault : colors.cardBg,
                  borderColor: isSelected ? colors.accentDefault : colors.borderDefault,
                  shadowOpacity: isDark ? 0.3 : 0.06,
                },
              ]}
              onPress={() => {
                try {
                  void Haptics.selectionAsync();
                } catch {
                  // safe fallback
                }
                onSelectCategory(cat);
              }}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`${cat.name}, ${productCount} items available`}
            >
              <IconComp
                size={14}
                color={isSelected ? '#FFFFFF' : colors.textPrimary}
                weight={isSelected ? 'regular' : 'light'}
              />
              <Text
                style={[
                  styles.chipText,
                  { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                ]}
              >
                {cat.name}
              </Text>
              {productCount > 0 && (
                <View
                  style={[
                    styles.countBadge,
                    {
                      backgroundColor: isSelected
                        ? 'rgba(255, 255, 255, 0.25)'
                        : colors.surfaceSubtle,
                      borderColor: isSelected ? 'transparent' : colors.borderHairline,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.countText,
                      { color: isSelected ? '#FFFFFF' : colors.textMuted },
                    ]}
                  >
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
    letterSpacing: 0.5,
  },
  benchTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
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
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  chipText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    fontWeight: '600',
  },
  countBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 999,
    borderWidth: 1,
  },
  countText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
  },
});
