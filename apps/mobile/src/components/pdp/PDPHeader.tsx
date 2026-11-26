import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ArrowLeft, MagnifyingGlass, ShoppingCart } from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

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
  serialCode,
  cartCount,
  onBack,
  onSearch,
  onCart,
}: PDPHeaderProps) {
  return (
    <View style={[styles.container, { paddingTop: Math.max(topInset, 10) + 4 }]}>
      <TouchableOpacity
        style={styles.iconBtn}
        onPress={onBack}
        activeOpacity={0.8}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <ArrowLeft size={20} color={colors.textPrimary} weight="light" />
      </TouchableOpacity>

      <View style={styles.titleCol}>
        <Text style={styles.brandTitle}>LAPTOPMITRA</Text>
        <Text style={styles.recordTag}>BENCH RECORD • {serialCode}</Text>
      </View>

      <View style={styles.rightActions}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={onSearch}
          activeOpacity={0.8}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Search inventory"
        >
          <MagnifyingGlass size={18} color={colors.textPrimary} weight="light" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={onCart}
          activeOpacity={0.8}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={`Shopping cart with ${cartCount} items`}
        >
          <ShoppingCart size={18} color={colors.textPrimary} weight="light" />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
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
    backgroundColor: colors.bgCanvas,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderDefault,
  },
  titleCol: {
    alignItems: 'center',
    gap: 1,
  },
  brandTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  recordTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.accentDefault,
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
    borderColor: colors.borderDefault,
    backgroundColor: colors.cardBg,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.accentDefault,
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
