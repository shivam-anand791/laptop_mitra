import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ShoppingCart, Lightning } from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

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
  const formatPrice = (p: number) => `₹${Math.round(p).toLocaleString('en-IN')}`;

  return (
    <View style={[styles.container, { paddingBottom: Math.max(bottomInset, 12) + 4 }]}>
      <View style={styles.priceCol}>
        <Text style={styles.priceLabel}>TOTAL AMOUNT</Text>
        <Text style={styles.priceMain}>{formatPrice(price)}</Text>
      </View>

      <View style={styles.actionsRow}>
        {/* Add to Cart */}
        <TouchableOpacity
          style={styles.cartBtn}
          onPress={onAddToCart}
          activeOpacity={0.8}
          disabled={!isAvailable || isPending}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Add to cart"
        >
          <ShoppingCart size={16} color={colors.accentDefault} weight="light" />
          <Text style={styles.cartBtnText}>{isPending ? 'ADDING...' : 'CART'}</Text>
        </TouchableOpacity>

        {/* Buy Now CTA */}
        <TouchableOpacity
          style={[styles.buyBtn, !isAvailable && styles.buyBtnDisabled]}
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
    backgroundColor: colors.bgCanvas,
    borderTopWidth: 1,
    borderTopColor: colors.borderDefault,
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
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  priceMain: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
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
    borderColor: colors.accentDefault,
    backgroundColor: colors.cardBg,
    justifyContent: 'center',
  },
  cartBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.4,
  },
  buyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    height: 44, // 44pt touch target
    borderRadius: radius.xs,
    backgroundColor: colors.accentDefault,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    justifyContent: 'center',
  },
  buyBtnDisabled: {
    backgroundColor: colors.textMuted,
    borderColor: colors.textMuted,
  },
  buyBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
