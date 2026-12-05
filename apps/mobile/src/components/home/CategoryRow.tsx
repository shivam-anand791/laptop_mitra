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
  onSeeAllPress?: () => void;
}

const getCategoryIcon = (slugOrName: string) => {
  const s = slugOrName.toLowerCase();
  if (s.includes('gaming')) return GameController;
  if (s.includes('student') || s.includes('school')) return GraduationCap;
  if (s.includes('budget') || s.includes('price')) return Sparkle;
  if (s.includes('business') || s.includes('corp')) return Briefcase;
  if (s.includes('apple') || s.includes('macbook')) return DeviceMobile;
  return Laptop;
};

export default function CategoryRow({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onSeeAllPress,
}: CategoryRowProps) {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      {/* Header Row: Category Title + See All */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Shop by Category</Text>
          <Text style={[styles.sectionMono, { color: colors.textMuted }]}>
            SORTED BY FORM-FACTOR & PERFORMANCE
          </Text>
        </View>
        <TouchableOpacity
          onPress={onSeeAllPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          activeOpacity={0.7}
          style={styles.seeAllBtn}
        >
          <Text style={[styles.seeAllText, { color: colors.accentDefault }]}>See All</Text>
          <Text style={[styles.seeAllChevron, { color: colors.accentDefault }]}>›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          const IconComp = getCategoryIcon(cat.slug || cat.name || '');
          const catName = cat.name || 'Category';
          const shortTitle = catName.includes('&')
            ? catName.split('&')[0]!.trim()
            : catName.length > 13
            ? catName.slice(0, 12) + '..'
            : catName;

          return (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.squircleCard,
                {
                  backgroundColor: isSelected
                    ? isDark ? 'rgba(255, 107, 43, 0.2)' : '#FFF3ED'
                    : colors.cardBg,
                  borderColor: isSelected ? colors.primary : colors.borderHairline,
                  shadowOpacity: isDark ? 0.35 : 0.08,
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
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`${cat.name} category`}
            >
              <View
                style={[
                  styles.iconContainer,
                  {
                    backgroundColor: isSelected
                      ? colors.primary
                      : isDark
                      ? '#222624'
                      : '#F2EFEB',
                  },
                ]}
              >
                <IconComp
                  size={22}
                  color={isSelected ? '#FFFFFF' : isDark ? '#E5E7EB' : colors.textPrimary}
                  weight={isSelected ? 'bold' : 'regular'}
                />
              </View>

              <Text
                style={[
                  styles.cardTitle,
                  {
                    color: isSelected ? colors.primary : colors.textPrimary,
                    fontWeight: isSelected ? '700' : '600',
                  },
                ]}
                numberOfLines={1}
              >
                {shortTitle}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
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
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingBottom: 2,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  seeAllChevron: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    gap: 12,
    paddingVertical: 4,
  },
  squircleCard: {
    width: 82,
    height: 94,
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 11,
    textAlign: 'center',
  },
});
