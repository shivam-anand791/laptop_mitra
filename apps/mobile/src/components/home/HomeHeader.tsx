import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MagnifyingGlass, Bell } from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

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
  return (
    <View style={[styles.container, { paddingTop: Math.max(topInset, 12) + 6 }]}>
      {/* Brand & Workshop Reg Mark */}
      <View style={styles.brandRow}>
        <View style={styles.brandTitleCol}>
          <Text style={styles.brandMark}>LAPTOPMITRA</Text>
          <Text style={styles.inspectionMark}>THE CERTIFIED BENCH • REFURBISHED IN</Text>
        </View>

        <View style={styles.actionsRow}>
          {onNotificationPress && (
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={onNotificationPress}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
            >
              <Bell size={20} color={colors.textPrimary} weight="light" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tap-to-Search Input */}
      <TouchableOpacity
        style={styles.searchBar}
        onPress={onSearchPress}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Search certified laptops, brands, and models"
      >
        <MagnifyingGlass size={16} color={colors.accentDefault} weight="regular" />
        <Text style={styles.searchPlaceholder}>
          Search inventory (e.g. MacBook Air M1, ThinkPad T14)...
        </Text>
        <View style={styles.searchKbd}>
          <Text style={styles.searchKbdText}>SCAN</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bgCanvas,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderDefault,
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
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  inspectionMark: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '600',
    color: colors.accentDefault,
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
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.cardBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.xs,
    paddingHorizontal: 12,
    height: 42,
    gap: 10,
  },
  searchPlaceholder: {
    flex: 1,
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  searchKbd: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  searchKbdText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.4,
  },
});
