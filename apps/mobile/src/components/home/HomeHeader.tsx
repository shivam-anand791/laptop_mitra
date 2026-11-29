import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MagnifyingGlass, Bell, Sun, Moon } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface HomeHeaderProps {
  topInset: number;
  onSearchPress: () => void;
  onNotificationPress?: () => void;
}

export default function HomeHeader({
  topInset,
  onSearchPress,
  onNotificationPress,
}: HomeHeaderProps) {
  const { colors, isDark, toggleTheme } = useTheme();

  const handleToggleTheme = () => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // safe fallback
    }
    void toggleTheme();
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(topInset, 12) + 6,
          backgroundColor: colors.bgCanvas,
          borderBottomColor: colors.borderHairline,
        },
      ]}
    >
      {/* Brand & Workshop Reg Mark */}
      <View style={styles.brandRow}>
        <View style={styles.brandTitleCol}>
          <Text style={[styles.brandMark, { color: colors.textPrimary }]}>LAPTOP MITRA</Text>
          <Text style={[styles.inspectionMark, { color: colors.accentDefault }]}>
            THE CERTIFIED BENCH • REFURBISHED IN INDIA
          </Text>
        </View>

        <View style={styles.actionsRow}>
          {/* Quick Theme Switcher */}
          <TouchableOpacity
            style={[
              styles.iconBtn,
              {
                backgroundColor: colors.cardBg,
                borderColor: colors.borderDefault,
              },
            ]}
            onPress={handleToggleTheme}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            activeOpacity={0.7}
          >
            {isDark ? (
              <Sun size={18} color={colors.accentDefault} weight="bold" />
            ) : (
              <Moon size={18} color={colors.textPrimary} weight="bold" />
            )}
          </TouchableOpacity>

          {onNotificationPress && (
            <TouchableOpacity
              style={[
                styles.iconBtn,
                {
                  backgroundColor: colors.cardBg,
                  borderColor: colors.borderDefault,
                },
              ]}
              onPress={onNotificationPress}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              activeOpacity={0.7}
            >
              <Bell size={18} color={colors.textPrimary} weight="light" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tap-to-Search Input */}
      <TouchableOpacity
        style={[
          styles.searchBar,
          {
            backgroundColor: colors.cardBg,
            borderColor: colors.borderDefault,
          },
        ]}
        onPress={onSearchPress}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Search certified laptops, brands, and models"
      >
        <MagnifyingGlass size={16} color={colors.accentDefault} weight="regular" />
        <Text style={[styles.searchPlaceholder, { color: colors.textMuted }]}>
          Search inventory (e.g. MacBook Air M1, ThinkPad T14)...
        </Text>
        <View
          style={[
            styles.searchKbd,
            {
              backgroundColor: colors.bgCanvas,
              borderColor: colors.borderHairline,
            },
          ]}
        >
          <Text style={[styles.searchKbdText, { color: colors.textMuted }]}>SCAN</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  brandTitleCol: {
    gap: 2,
  },
  brandMark: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  inspectionMark: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    height: 44,
    gap: 10,
  },
  searchPlaceholder: {
    flex: 1,
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
  },
  searchKbd: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  searchKbdText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
