import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ArrowLeft, MagnifyingGlass, ShoppingCart } from 'phosphor-react-native';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface PDPHeaderProps {
  topInset: number;
  serialCode: string;
  cartCount: number;
  onBack: () => void;
  onSearch: () => void;
  onCart: () => void;
}

export default function PDPHeader({
  topInset,
  serialCode: _serialCode,
  cartCount,
  onBack,
  onSearch,
  onCart,
}: PDPHeaderProps) {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(topInset, 10) + 4,
          backgroundColor: isDark ? '#141615' : colors.bgCanvas,
          borderBottomColor: isDark ? 'rgba(255,255,255,0.08)' : colors.borderDefault,
        },
      ]}
    >
      <TouchableOpacity
        style={[
          styles.iconBtn,
          {
            backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
            borderColor: isDark ? 'rgba(255,255,255,0.1)' : colors.borderDefault,
          },
        ]}
        onPress={onBack}
        activeOpacity={0.8}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <ArrowLeft size={20} color={colors.textPrimary} weight="light" />
      </TouchableOpacity>

      <View style={styles.titleCol}>
        <Text style={[styles.brandTitle, { color: colors.textPrimary }]}>LAPTOP MITRA</Text>
        <Text style={[styles.recordTag, { color: colors.accentDefault }]}>CERTIFIED BENCH INSPECTION</Text>
      </View>

      <View style={styles.rightActions}>
        <TouchableOpacity
          style={[
            styles.iconBtn,
            {
              backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : colors.borderDefault,
            },
          ]}
          onPress={onSearch}
          activeOpacity={0.8}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Search inventory"
        >
          <MagnifyingGlass size={18} color={colors.textPrimary} weight="light" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.iconBtn,
            {
              backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : colors.borderDefault,
            },
          ]}
          onPress={onCart}
          activeOpacity={0.8}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={`Shopping cart with ${cartCount} items`}
        >
          <ShoppingCart size={18} color={colors.textPrimary} weight="light" />
          {cartCount > 0 && (
            <View style={[styles.cartBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.cartBadgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
  },
  titleCol: {
    alignItems: 'center',
    gap: 1,
  },
  brandTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  recordTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.xs,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    borderRadius: radius.xs,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
