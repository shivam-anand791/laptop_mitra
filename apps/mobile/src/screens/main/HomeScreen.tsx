import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRight } from 'phosphor-react-native';
import {
  useProducts,
  useCategories,
  useAddToCart,
  useCartSyncState,
  MOBILE_CART_ERROR_MESSAGE,
} from '../../hooks/useApi';
import { useAuth } from '../../providers/AuthProvider';
import { Product, Category } from '@laptopmitra/types';
import { MainStackNavigationProp } from '../../navigation/types';
import ProductCard from '../../components/ProductCard';
import { ProductCardSkeleton } from '../../components/Skeleton';
import CorporateQuoteModal from '../../components/CorporateQuoteModal';
import QualityProcessModal from '../../components/QualityProcessModal';
import HomeHeader from '../../components/home/HomeHeader';
import LiveTickerBar from '../../components/home/LiveTickerBar';
import HeroBannerCarousel from '../../components/home/HeroBannerCarousel';
import DealOfDayCard from '../../components/home/DealOfDayCard';
import CategoryRow from '../../components/home/CategoryRow';
import BenchTrustStrip from '../../components/home/BenchTrustStrip';
import ServiceEntryPoints from '../../components/home/ServiceEntryPoints';
import { colors, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

const FALLBACK_CATEGORIES: Category[] = [
  { id: 'cat-mac', name: 'Apple MacBooks', slug: 'apple-macbooks', _count: { products: 2 } } as any,
  { id: 'cat-biz', name: 'Business Laptops', slug: 'business-laptops', _count: { products: 11 } } as any,
  { id: 'cat-gaming', name: 'Gaming & Performance', slug: 'gaming-laptops', _count: { products: 14 } } as any,
  { id: 'cat-student', name: 'Student & Budget', slug: 'student-budget', _count: { products: 8 } } as any,
];

const FALLBACK_FEATURED: Product[] = [
  {
    id: 'prod-macbook-air',
    name: 'Apple MacBook Air 13.3" (M1 / 8GB / 256GB SSD)',
    slug: 'macbook-air-m1',
    price: 48999 as any,
    compareAtPrice: 92900 as any,
    isFeatured: true,
    stock: 12,
    images: [{ id: 'img-1', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80', isPrimary: true }],
    category: { id: 'cat-mac', name: 'Apple MacBooks', slug: 'apple-macbooks' } as any,
    metadata: { processor: 'Apple M1 Chip', ram: '8GB', storage: '256GB SSD', condition: 'Grade A+', grade: 'A+', batteryHealth: '94%', serial: 'LM-0042' },
  } as any,
  {
    id: 'prod-dell-latitude-7420',
    name: 'Dell Latitude 7420 (Core i5 11th Gen / 16GB / 512GB)',
    slug: 'dell-latitude-7420',
    price: 34999 as any,
    compareAtPrice: 85000 as any,
    isFeatured: true,
    stock: 8,
    images: [{ id: 'img-2', url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80', isPrimary: true }],
    category: { id: 'cat-biz', name: 'Business Laptops', slug: 'business-laptops' } as any,
    metadata: { processor: 'Intel Core i5-1145G7', ram: '16GB DDR4', storage: '512GB SSD', condition: 'Grade A', grade: 'A', batteryHealth: '91%', serial: 'LM-0118' },
  } as any,
  {
    id: 'prod-thinkpad-t14',
    name: 'Lenovo ThinkPad T14 Gen 2 (Ryzen 5 PRO / 16GB / 512GB)',
    slug: 'thinkpad-t14-gen-2',
    price: 37999 as any,
    compareAtPrice: 95000 as any,
    isFeatured: true,
    stock: 6,
    images: [{ id: 'img-3', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80', isPrimary: true }],
    category: { id: 'cat-biz', name: 'Business Laptops', slug: 'business-laptops' } as any,
    metadata: { processor: 'AMD Ryzen 5 PRO 5650U', ram: '16GB', storage: '512GB SSD', condition: 'Grade A+', grade: 'A+', batteryHealth: '96%', serial: 'LM-0229' },
  } as any,
];

const FALLBACK_NEW_ARRIVALS: Product[] = [
  {
    id: 'prod-hp-elitebook-840',
    name: 'HP EliteBook 840 G8 (Core i5 11th Gen / 16GB / 256GB)',
    slug: 'hp-elitebook-840-g8',
    price: 32999 as any,
    compareAtPrice: 88000 as any,
    isNewArrival: true,
    stock: 14,
    images: [{ id: 'img-4', url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80', isPrimary: true }],
    category: { id: 'cat-student', name: 'Student & Budget', slug: 'student-budget' } as any,
    metadata: { processor: 'Intel Core i5-1135G7', ram: '16GB', storage: '256GB SSD', condition: 'Grade A', grade: 'A', batteryHealth: '89%', serial: 'LM-0341' },
  } as any,
  {
    id: 'prod-dell-xps-13',
    name: 'Dell XPS 13 9310 (Core i7 11th Gen / 16GB / 512GB 4K)',
    slug: 'dell-xps-13-9310',
    price: 58999 as any,
    compareAtPrice: 145000 as any,
    isFeatured: true,
    stock: 4,
    images: [{ id: 'img-5', url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=80', isPrimary: true }],
    category: { id: 'cat-biz', name: 'Business Laptops', slug: 'business-laptops' } as any,
    metadata: { processor: 'Intel Core i7-1185G7', ram: '16GB LPDDR4x', storage: '512GB SSD', condition: 'Grade A+', grade: 'A+', batteryHealth: '93%', serial: 'LM-0419' },
  } as any,
];

export default function HomeScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();
  const insets = useSafeAreaInsets();
  const { colors: themeColors } = useTheme();
  const { isAuthenticated } = useAuth();
  const addToCart = useAddToCart();
  const { retryCartSync } = useCartSyncState();

  const [corporateModalVisible, setCorporateModalVisible] = useState(false);
  const [qualityModalVisible, setQualityModalVisible] = useState(false);
  const [dealTimeLeft, setDealTimeLeft] = useState({ hours: 14, minutes: 28, seconds: 50 });
  const [liveIndex, setLiveIndex] = useState(0);

  useEffect(() => {
    const ticker = setInterval(() => {
      setLiveIndex((prev) => (prev + 1) % 4);
    }, 3800);
    return () => clearInterval(ticker);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setDealTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev;
        if (seconds > 0) {
          seconds--;
        } else if (minutes > 0) {
          minutes--;
          seconds = 59;
        } else if (hours > 0) {
          hours--;
          minutes = 59;
          seconds = 59;
        }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const {
    data: featuredData,
    isLoading: featuredLoading,
    refetch: refetchFeatured,
    isRefetching: isRefetchingFeatured,
  } = useProducts({ featured: true, limit: 10 });

  const {
    data: newArrivalsData,
    isLoading: newArrivalsLoading,
    refetch: refetchNewArrivals,
    isRefetching: isRefetchingNewArrivals,
  } = useProducts({ newArrival: true, limit: 10 });

  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    refetch: refetchCategories,
    isRefetching: isRefetchingCategories,
  } = useCategories();

  const navigateToProduct = (productId: string) => {
    navigation.navigate('ProductDetail', { productId });
  };

  const handleQuickAddToCart = (product: Product) => {
    if (!isAuthenticated) {
      Alert.alert('Login Required', 'Please login to add items to your cart.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => navigation.navigate('Auth' as any) },
      ]);
      return;
    }
    addToCart.mutate(
      { productId: product.id, quantity: 1 },
      {
        onSuccess: () => Alert.alert('Added to Cart', `${product.name} added to your cart.`),
        onError: () =>
          Alert.alert('Cart Update', MOBILE_CART_ERROR_MESSAGE, [
            { text: 'Dismiss', style: 'cancel' },
            { text: 'Retry', onPress: () => void retryCartSync() },
          ]),
      },
    );
  };

  const rawCategories = Array.isArray(categoriesData)
    ? categoriesData
    : (categoriesData && 'categories' in (categoriesData as object)
        ? (categoriesData as { categories: Category[] }).categories
        : []);
  const categories = rawCategories.length > 0 ? rawCategories : FALLBACK_CATEGORIES;
  const rawFeatured = featuredData?.products ?? [];
  const featuredProducts = rawFeatured.length > 0 ? rawFeatured : FALLBACK_FEATURED;
  const rawNewArrivals = newArrivalsData?.products ?? [];
  const newArrivals = rawNewArrivals.length > 0 ? rawNewArrivals : FALLBACK_NEW_ARRIVALS;

  const isRefreshing = isRefetchingFeatured || isRefetchingNewArrivals || isRefetchingCategories;
  const isLoading = featuredLoading && newArrivalsLoading && categoriesLoading;

  return (
    <View style={[styles.root, { backgroundColor: themeColors.bgCanvas }]}>
      {/* 1. Header with Tap-to-Search */}
      <HomeHeader
        topInset={insets.top}
        onSearchPress={() => navigation.navigate('Search')}
        onNotificationPress={() => navigation.navigate('NotificationPreferences')}
      />

      {/* 2. Live Activity Social Proof Bar */}
      <LiveTickerBar activeIndex={liveIndex} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 90, 110) },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              refetchFeatured();
              refetchNewArrivals();
              refetchCategories();
            }}
            tintColor={themeColors.accentDefault}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* 3. Hero Spotlight Banner Carousel */}
        <HeroBannerCarousel
          onExplorePress={(prodId) => {
            if (prodId) {
              navigateToProduct(prodId);
            } else {
              navigation.navigate('MainTabs', { screen: 'Store' } as any);
            }
          }}
        />

        {/* 4. Deal of the Day (Countdown + Certified Bench Unit) */}
        <DealOfDayCard
          timeLeft={dealTimeLeft}
          onPress={() => navigateToProduct(featuredProducts[0]?.id || 'prod-macbook-air')}
        />

        {/* 5. Category Row */}
        <CategoryRow
          categories={categories}
          onSelectCategory={(cat) => {
            navigation.navigate('MainTabs', {
              screen: 'Store',
              params: { categoryId: cat.id, categoryName: cat.name },
            } as any);
          }}
          onSeeAllPress={() => navigation.navigate('MainTabs', { screen: 'Store' } as any)}
        />

        {/* 5. Section: Certified Bench Favorites */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>Top Certified Picks</Text>
              <Text style={styles.sectionSub}>TESTED HARDWARE READY FOR DISPATCH</Text>
            </View>
            <TouchableOpacity
              style={styles.viewAllRow}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Store' } as any)}
              activeOpacity={0.8}
            >
              <Text style={styles.viewAllText}>ALL INVENTORY</Text>
              <ArrowRight size={12} color={colors.accentDefault} weight="bold" />
            </TouchableOpacity>
          </View>

          {isLoading && featuredProducts.length === 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
              {[1, 2, 3].map((k) => (
                <View key={k} style={{ width: 173 }}>
                  <ProductCardSkeleton />
                </View>
              ))}
            </ScrollView>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScroll}
            >
              {featuredProducts.map((prod) => (
                <View key={prod.id} style={{ width: 173 }}>
                  <ProductCard
                    product={prod}
                    width={173}
                    layout="grid"
                    onPress={() => navigateToProduct(prod.id)}
                    onAddToCart={() => handleQuickAddToCart(prod)}
                  />
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* 6. Section: Enterprise Portals */}
        <ServiceEntryPoints
          onCorporatePress={() => setCorporateModalVisible(true)}
          onExchangePress={() => navigation.navigate('BuybackGuarantee')}
          onLeasingPress={() => setCorporateModalVisible(true)}
        />

        {/* 7. Section: Fresh Bench Releases */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>Fresh Arrivals</Text>
              <Text style={styles.sectionSub}>RECENTLY INSPECTED QUALITY HARDWARE</Text>
            </View>
            <TouchableOpacity
              style={styles.viewAllRow}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Store' } as any)}
              activeOpacity={0.8}
            >
              <Text style={styles.viewAllText}>VIEW NEW</Text>
              <ArrowRight size={12} color={colors.accentDefault} weight="bold" />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}
          >
            {newArrivals.map((prod) => (
              <View key={prod.id} style={{ width: 173 }}>
                <ProductCard
                  product={prod}
                  width={173}
                  layout="grid"
                  onPress={() => navigateToProduct(prod.id)}
                  onAddToCart={() => handleQuickAddToCart(prod)}
                />
              </View>
            ))}
          </ScrollView>
        </View>

        {/* 8. Single Certified Bench Trust Strip */}
        <BenchTrustStrip />
      </ScrollView>

      {/* Modals */}
      <CorporateQuoteModal
        visible={corporateModalVisible}
        onClose={() => setCorporateModalVisible(false)}
      />

      <QualityProcessModal
        visible={qualityModalVisible}
        onClose={() => setQualityModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xs + 4,
  },
  sectionTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionMono: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.5,
  },
  sectionSub: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    color: colors.textMuted,
    letterSpacing: 0.3,
    marginTop: 1,
  },
  viewAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.4,
  },
  horizontalScroll: {
    paddingHorizontal: spacing.lg,
    gap: 12,
  },
});
