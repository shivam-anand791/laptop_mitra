import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ShoppingCart, Lightning } from 'phosphor-react-native';
import { radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

interface StickyBuyBarProps {
  price: number;
  isAvailable: boolean;
  isPending: boolean;
  bottomInset: number;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export default function StickyBuyBar({
  price,
  isAvailable,
  isPending,
  bottomInset,
  onAddToCart,
  onBuyNow,
}: StickyBuyBarProps) {
  const { colors, isDark } = useTheme();
  const formatPrice = (p: number) => `₹${Math.round(p).toLocaleString('en-IN')}`;

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: Math.max(bottomInset, 12) + 4,
          backgroundColor: isDark ? '#141615' : colors.bgCanvas,
          borderTopColor: isDark ? 'rgba(255,255,255,0.08)' : colors.borderDefault,
        },
      ]}
    >
      <View style={styles.priceCol}>
        <Text style={[styles.priceLabel, { color: colors.textMuted }]}>TOTAL AMOUNT</Text>
        <Text style={[styles.priceMain, { color: colors.textPrimary }]}>{formatPrice(price)}</Text>
      </View>

      <View style={styles.actionsRow}>
        {/* Add to Cart */}
        <TouchableOpacity
          style={[
            styles.cartBtn,
            {
              backgroundColor: isDark ? '#1A1D1C' : colors.cardBg,
              borderColor: colors.accentDefault,
            },
          ]}
          onPress={onAddToCart}
          activeOpacity={0.8}
          disabled={!isAvailable || isPending}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Add to cart"
        >
          <ShoppingCart size={16} color={colors.accentDefault} weight="light" />
          <Text style={[styles.cartBtnText, { color: colors.accentDefault }]}>
            {isPending ? 'ADDING...' : 'CART'}
          </Text>
        </TouchableOpacity>

        {/* Buy Now CTA */}
        <TouchableOpacity
          style={[
            styles.buyBtn,
            { backgroundColor: colors.accentDefault, borderColor: colors.accentDefault },
            !isAvailable && [styles.buyBtnDisabled, { backgroundColor: colors.textMuted, borderColor: colors.textMuted }],
          ]}
          onPress={onBuyNow}
          activeOpacity={0.8}
          disabled={!isAvailable || isPending}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={isAvailable ? 'Buy this machine now' : 'Currently out of stock'}
        >
          <Lightning size={16} color="#FFFFFF" weight="fill" />
          <Text style={styles.buyBtnText}>{isAvailable ? 'BUY NOW' : 'OUT OF STOCK'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm + 2,
    zIndex: 99,
  },
  priceCol: {
    gap: 1,
  },
  priceLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  priceMain: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 18,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 44, // 44pt touch target
    borderRadius: radius.xs,
    borderWidth: 1,
    justifyContent: 'center',
  },
  cartBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  buyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    height: 44, // 44pt touch target
    borderRadius: radius.xs,
    borderWidth: 1,
    justifyContent: 'center',
  },
  buyBtnDisabled: {},
  buyBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
