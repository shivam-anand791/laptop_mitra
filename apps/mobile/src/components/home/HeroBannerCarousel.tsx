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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDE_GAP = 16;
const BANNER_WIDTH = Math.min(SCREEN_WIDTH - 32, 420);
const SNAP_INTERVAL = BANNER_WIDTH + SLIDE_GAP;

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
    badge: 'GRADE A+ CERTIFIED',
    title: 'Certified Refurbished\nLaptops',
    subtitle: 'Tested on 50+ Hardware Diagnostics',
    ctaText: 'Explore now',
    // TODO: replace stock Unsplash image with studio hardware photography
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
    productId: 'prod-macbook-air',
  },
  {
    id: 'slide-2',
    badge: 'WORKHORSE BENCH',
    title: 'Enterprise Fleet\nThinkPad & Dell',
    subtitle: 'High Performance • Instant Delivery',
    ctaText: 'View Deals',
    // TODO: replace stock Unsplash image with studio hardware photography
    imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80',
    productId: 'prod-dell-latitude-7420',
  },
  {
    id: 'slide-3',
    badge: 'STUDENT & BUDGET',
    title: 'High Performance\nAffordable Laptops',
    subtitle: 'Starting from ₹13,999 with 6M Warranty',
    ctaText: 'Shop Budget',
    // TODO: replace stock Unsplash image with studio hardware photography
    imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop&q=80',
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
    if (process.env.NODE_ENV === 'test') return;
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
    const index = Math.round(offsetX / SNAP_INTERVAL);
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
            borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(17,17,16,0.12)',
          },
        ]}
      >
        {/* Full-Bleed Photography Backdrop */}
        <Image
          source={{ uri: item.imageUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
        />

        {/* Left-to-Right Editorial Scrim */}
        <LinearGradient
          colors={['rgba(20, 22, 21, 0.95)', 'rgba(20, 22, 21, 0.74)', 'rgba(20, 22, 21, 0.18)']}
          locations={[0, 0.56, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Left Content Overlay */}
        <View style={styles.textColumn}>
          <View style={styles.badgeRow}>
            <View style={[styles.badgeDot, { backgroundColor: colors.primary }]} />
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>

          <Text style={styles.titleText} numberOfLines={2}>
            {item.title}
          </Text>

          <Text style={styles.subtitleText} numberOfLines={1}>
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
            activeOpacity={0.85}
          >
            <Text style={styles.ctaBtnText}>{item.ctaText}</Text>
            <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
          </TouchableOpacity>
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
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        contentContainerStyle={styles.listContainer}
        snapToInterval={SNAP_INTERVAL}
        snapToAlignment="start"
        decelerationRate="fast"
        getItemLayout={(_, index) => ({
          length: SNAP_INTERVAL,
          offset: SNAP_INTERVAL * index,
          index,
        })}
      />

      {/* Tactile Pagination Dots */}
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
    marginVertical: spacing.xs,
    alignItems: 'center',
  },
  listContainer: {
    paddingHorizontal: 16,
  },
  bannerCard: {
    height: 156,
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: '#141615',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginRight: SLIDE_GAP,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  textColumn: {
    maxWidth: '72%',
    justifyContent: 'center',
    gap: 5,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
    color: '#FF7A52',
    letterSpacing: 0.6,
  },
  titleText: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 19,
    fontWeight: '700',
    lineHeight: 23,
    letterSpacing: -0.4,
    color: '#FDFCF8',
  },
  subtitleText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    lineHeight: 15,
    color: 'rgba(253, 252, 248, 0.8)',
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
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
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
