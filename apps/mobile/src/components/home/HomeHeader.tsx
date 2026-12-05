import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { MagnifyingGlass, Bell, Sun, Moon } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';
import BrandLogo from '../BrandLogo';

const SEARCH_HINTS = [
  'Search MacBook Air M1...',
  'Search laptops under ₹35,000...',
  'Search ThinkPad X1 Carbon...',
  'Search RTX gaming laptops...',
  'Search Dell Latitude i7...',
  'Search HP EliteBook 16GB...',
];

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
  const [hintIndex, setHintIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const translateYAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (process.env.NODE_ENV === 'test') return;
    const interval = setInterval(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 240, useNativeDriver: true }),
        Animated.timing(translateYAnim, { toValue: -8, duration: 240, useNativeDriver: true }),
      ]).start(() => {
        setHintIndex((prev) => (prev + 1) % SEARCH_HINTS.length);
        translateYAnim.setValue(8);
        Animated.parallel([
          Animated.timing(fadeAnim, { toValue: 1, duration: 240, useNativeDriver: true }),
          Animated.timing(translateYAnim, { toValue: 0, duration: 240, useNativeDriver: true }),
        ]).start();
      });
    }, 2800);
    return () => clearInterval(interval);
  }, [fadeAnim, translateYAnim]);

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
      {/* Brand & Workshop Reg Mark with Logo Icon */}
      <View style={styles.brandRow}>
        <View style={styles.brandTitleCol}>
          <BrandLogo size="md" showBadge />
          <Text style={[styles.inspectionMark, { color: colors.textSecondary }]}>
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
              <Bell size={18} color={colors.textPrimary} weight="regular" />
              <View style={[styles.notificationDot, { backgroundColor: colors.primary }]} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tap-to-Search Input with Cycling Hints */}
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
        accessibilityLabel={`Search certified laptops. Currently suggesting: ${SEARCH_HINTS[hintIndex]}`}
      >
        <MagnifyingGlass size={18} color={colors.textMuted} weight="regular" />
        <View style={styles.placeholderContainer}>
          <Animated.Text
            style={[
              styles.searchPlaceholder,
              {
                color: colors.textPlaceholder,
                opacity: fadeAnim,
                transform: [{ translateY: translateYAnim }],
              },
            ]}
            numberOfLines={1}
          >
            {SEARCH_HINTS[hintIndex]}
          </Animated.Text>
        </View>
        <View
          style={[
            styles.searchCircleBtn,
            {
              backgroundColor: colors.primary,
            },
          ]}
        >
          <MagnifyingGlass size={16} color="#FFFFFF" weight="bold" />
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
  brandLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandLogoIcon: {
    width: 26,
    height: 26,
    borderRadius: 6,
  },
  brandMark: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  inspectionMark: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 6,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingLeft: 14,
    paddingRight: 6,
    height: 48,
    gap: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  placeholderContainer: {
    flex: 1,
    overflow: 'hidden',
    height: 24,
    justifyContent: 'center',
  },
  searchPlaceholder: {
    flex: 1,
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
  },
  searchCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
