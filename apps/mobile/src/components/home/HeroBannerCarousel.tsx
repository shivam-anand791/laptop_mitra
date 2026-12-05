import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_WIDTH = Math.min(SCREEN_WIDTH - 32, 420);

interface SlideItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  imageUrl: string;
  productId?: string;
}

const DEFAULT_SLIDES: SlideItem[] = [
  {
    id: 'slide-1',
    badge: 'GRADE A++ CERTIFIED',
    title: 'Certified Refurbished\nLaptops',
    subtitle: 'Tested on 50+ Hardware Diagnostics',
    ctaText: 'Explore now',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
    productId: 'prod-macbook-air',
  },
  {
    id: 'slide-2',
    badge: 'WORKHORSE BENCH',
    title: 'Enterprise Fleet\nThinkPad & Dell',
    subtitle: 'High Performance • Instant Delivery',
    ctaText: 'View Deals',
    imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80',
    productId: 'prod-dell-latitude-7420',
  },
  {
    id: 'slide-3',
    badge: 'STUDENT & BUDGET',
    title: 'High Performance\nAffordable Laptops',
    subtitle: 'Starting from ₹13,999 with 6M Warranty',
    ctaText: 'Shop Budget',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
    productId: 'prod-hp-elitebook-840',
  },
];

interface HeroBannerCarouselProps {
  onExplorePress: (productId?: string) => void;
}

export default function HeroBannerCarousel({ onExplorePress }: HeroBannerCarouselProps) {
  const { colors, isDark } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList<SlideItem>>(null);

  // Auto-advance banner every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % DEFAULT_SLIDES.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / BANNER_WIDTH);
    if (index >= 0 && index < DEFAULT_SLIDES.length && index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const renderSlide = ({ item }: { item: SlideItem }) => {
    return (
      <View
        style={[
          styles.bannerCard,
          {
            width: BANNER_WIDTH,
            backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
            borderColor: colors.borderHairline,
            shadowOpacity: isDark ? 0.4 : 0.08,
          },
        ]}
      >
        {/* Left Content Column */}
        <View style={styles.textColumn}>
          <View style={styles.badgeRow}>
            <View style={[styles.badgeDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.badgeText, { color: colors.primary }]}>{item.badge}</Text>
          </View>

          <Text style={[styles.titleText, { color: colors.textPrimary }]} numberOfLines={2}>
            {item.title}
          </Text>

          <Text style={[styles.subtitleText, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.subtitle}
          </Text>

          <TouchableOpacity
            style={[
              styles.ctaBtn,
              {
                backgroundColor: colors.primary,
                shadowColor: colors.primary,
              },
            ]}
            onPress={() => {
              try {
                void Haptics.selectionAsync();
              } catch {
                // safe fallback
              }
              onExplorePress(item.productId);
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.ctaBtnText}>{item.ctaText}</Text>
            <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Right Floating Image */}
        <View style={styles.imageColumn}>
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.laptopImage}
            contentFit="contain"
            transition={200}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={DEFAULT_SLIDES}
        keyExtractor={(item) => item.id}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        contentContainerStyle={styles.listContainer}
        snapToInterval={BANNER_WIDTH}
        decelerationRate="fast"
      />

      {/* Modern Tactile Pagination Dots */}
      <View style={styles.paginationRow}>
        {DEFAULT_SLIDES.map((_, i) => {
          const isActive = activeIndex === i;
          return (
            <TouchableOpacity
              key={i}
              onPress={() => {
                setActiveIndex(i);
                flatListRef.current?.scrollToIndex({ index: i, animated: true });
              }}
              style={[
                styles.dot,
                isActive
                  ? [styles.activeDot, { backgroundColor: colors.primary }]
                  : { backgroundColor: isDark ? '#333735' : '#D1CDC7' },
              ]}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
    alignItems: 'center',
  },
  listContainer: {
    paddingHorizontal: 16,
  },
  bannerCard: {
    height: 165,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginRight: 16,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 4,
  },
  textColumn: {
    flex: 1.15,
    justifyContent: 'center',
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  titleText: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 22,
    letterSpacing: -0.4,
  },
  subtitleText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 10,
    lineHeight: 14,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.md,
    marginTop: 4,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  ctaBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  imageColumn: {
    flex: 0.95,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  laptopImage: {
    width: 140,
    height: 115,
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    width: 22,
    height: 6,
    borderRadius: 3,
  },
});
