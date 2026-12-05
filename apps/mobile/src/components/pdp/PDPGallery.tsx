import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Heart, CaretLeft, CaretRight, Cpu } from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface PDPGalleryProps {
  images: Array<{ id?: string; url: string }>;
  activeIndex: number;
  serialCode: string;
  isWishlisted: boolean;
  onIndexChange: (index: number) => void;
  onToggleWishlist: () => void;
}

export default function PDPGallery({
  images,
  activeIndex,
  serialCode,
  isWishlisted,
  onIndexChange,
  onToggleWishlist,
}: PDPGalleryProps) {
  const { colors, isDark } = useTheme();
  const cardWidth = SCREEN_WIDTH - 32;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.borderDefault,
        },
      ]}
    >
      {/* Wishlist Button */}
      <TouchableOpacity
        style={[
          styles.wishlistBtn,
          {
            backgroundColor: isWishlisted ? colors.accentDefault : isDark ? '#232725' : colors.bgCanvas,
            borderColor: isWishlisted ? colors.accentDefault : isDark ? 'rgba(255,255,255,0.1)' : colors.borderDefault,
          },
        ]}
        onPress={onToggleWishlist}
        activeOpacity={0.8}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
      >
        <Heart
          size={18}
          color={isWishlisted ? '#FFFFFF' : colors.textPrimary}
          weight={isWishlisted ? 'fill' : 'light'}
        />
      </TouchableOpacity>

      {/* Main Image Slider */}
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        nestedScrollEnabled
        onMomentumScrollEnd={(e) => {
          const offset = e.nativeEvent.contentOffset.x;
          const nextIndex = Math.round(offset / cardWidth);
          if (nextIndex >= 0 && nextIndex < images.length && nextIndex !== activeIndex) {
            onIndexChange(nextIndex);
          }
        }}
      >
        {images.map((item, idx) => (
          <View
            key={item.id || idx}
            style={[
              styles.imageSlide,
              {
                width: cardWidth,
                backgroundColor: isDark ? '#141615' : colors.bgCanvas,
              },
            ]}
          >
            {item.url ? (
              <Image
                source={{ uri: item.url }}
                style={styles.image}
                contentFit="contain"
                transition={200}
              />
            ) : (
              <View style={styles.placeholderBox}>
                <Cpu size={48} color={colors.textMuted} weight="light" />
                <Text style={styles.phText}>BENCH SPECIMEN PHOTO</Text>
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Navigation Arrows */}
      {images.length > 1 && (
        <>
          <TouchableOpacity
            style={[styles.arrowBtn, styles.arrowLeft]}
            onPress={() => onIndexChange(activeIndex > 0 ? activeIndex - 1 : images.length - 1)}
            activeOpacity={0.8}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <CaretLeft size={16} color={colors.textPrimary} weight="bold" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.arrowBtn, styles.arrowRight]}
            onPress={() => onIndexChange(activeIndex < images.length - 1 ? activeIndex + 1 : 0)}
            activeOpacity={0.8}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <CaretRight size={16} color={colors.textPrimary} weight="bold" />
          </TouchableOpacity>
        </>
      )}

      {/* Mono Inspection Stamp & Pagination Watermark */}
      <View style={styles.watermarkRow}>
        <Text style={styles.watermarkText}>[ ASSET: {serialCode} ]</Text>
        {images.length > 1 && (
          <Text style={styles.counterText}>
            {String(activeIndex + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
          </Text>
        )}
      </View>

      {/* Thumbnails */}
      {images.length > 1 && (
        <View style={styles.thumbnailRow}>
          {images.map((item, idx) => (
            <TouchableOpacity
              key={item.id || idx}
              style={[styles.thumbSquare, activeIndex === idx && styles.thumbSquareActive]}
              onPress={() => onIndexChange(idx)}
              activeOpacity={0.8}
            >
              <Image source={{ uri: item.url }} style={styles.thumbImage} contentFit="contain" />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.cardBg,
    borderRadius: radius.md, // 8px
    borderWidth: 1,
    borderColor: colors.borderDefault,
    overflow: 'hidden',
    position: 'relative',
  },
  wishlistBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: radius.xs,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wishlistBtnActive: {
    backgroundColor: colors.accentDefault,
    borderColor: colors.accentDefault,
  },
  imageSlide: {
    height: 240,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bgCanvas,
    padding: spacing.md,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderBox: {
    alignItems: 'center',
    gap: 6,
  },
  phText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  arrowBtn: {
    position: 'absolute',
    top: 104,
    zIndex: 9,
    width: 32,
    height: 32,
    borderRadius: radius.xs,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowLeft: {
    left: 8,
  },
  arrowRight: {
    right: 8,
  },
  watermarkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    backgroundColor: colors.bgCanvas,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.borderHairline,
  },
  watermarkText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.5,
  },
  counterText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.3,
  },
  thumbnailRow: {
    flexDirection: 'row',
    padding: spacing.sm,
    gap: 8,
    backgroundColor: colors.cardBg,
  },
  thumbSquare: {
    width: 48,
    height: 48,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    backgroundColor: colors.bgCanvas,
    overflow: 'hidden',
  },
  thumbSquareActive: {
    borderColor: colors.accentDefault,
    borderWidth: 2,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
});
