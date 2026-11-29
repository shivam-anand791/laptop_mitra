import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  MagnifyingGlass,
  Faders,
  ArrowsDownUp,
  SquaresFour,
  ListDashes,
  X,
  XCircle,
  FolderSimple,
  Laptop,
} from 'phosphor-react-native';
import {
  useProducts,
  useAddToCart,
  useProductFilters,
  useCartSyncState,
  MOBILE_CART_ERROR_MESSAGE,
} from '../../hooks/useApi';
import { useAuth } from '../../providers/AuthProvider';

import { Product } from '@laptopmitra/types';
import { MainTabParamList, MainStackNavigationProp } from '../../navigation/types';

type StoreRouteProp = RouteProp<MainTabParamList, 'Store'>;
import ProductCard from '../../components/ProductCard';
import FilterModal, { FilterState } from '../../components/FilterModal';
import Button from '../../components/ui/Button';
import { DataErrorView } from '../../components/DataErrorView';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

const PAGE_SIZE = 50;

type SortOption = 'newest' | 'price_asc' | 'price_desc';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
];

function normalizeStorageDisplay(val?: string | null): string {
  if (!val) return '';
  const clean = val.trim();
  if (/^256\s*(gb)?(\s*ssd)?$/i.test(clean)) return '256GB SSD';
  if (/^512\s*(gb)?(\s*ssd)?$/i.test(clean)) return '512GB SSD';
  if (
    /^1\s*(tb)?(\s*ssd)?$/i.test(clean) ||
    /^1000\s*(gb)?(\s*ssd)?$/i.test(clean) ||
    /^1024\s*(gb)?(\s*ssd)?$/i.test(clean)
  )
    return '1TB SSD';
  if (/^2\s*(tb)?(\s*ssd)?$/i.test(clean) || /^2000\s*(gb)?(\s*ssd)?$/i.test(clean))
    return '2TB SSD';
  if (/^128\s*(gb)?(\s*ssd)?$/i.test(clean)) return '128GB SSD';
  return clean;
}

function getProductBrand(product: Product): string {
  if (product.metadata?.brand) return product.metadata.brand;
  const name = product.name.toLowerCase();
  if (name.includes('dell')) return 'Dell';
  if (name.includes('hp') || name.includes('hewlett')) return 'HP';
  if (name.includes('lenovo') || name.includes('thinkpad')) return 'Lenovo';
  if (name.includes('apple') || name.includes('macbook')) return 'Apple';
  if (name.includes('asus')) return 'Asus';
  if (name.includes('acer')) return 'Acer';
  return '';
}

function getProductRam(product: Product): string {
  if (product.metadata?.ram) {
    const r = product.metadata.ram.toString().toUpperCase();
    if (r.includes('64')) return '64GB';
    if (r.includes('32')) return '32GB';
    if (r.includes('16')) return '16GB';
    if (r.includes('8')) return '8GB';
    return r;
  }
  const name = product.name.toUpperCase();
  if (name.includes('64GB') || name.includes('64 GB')) return '64GB';
  if (name.includes('32GB') || name.includes('32 GB')) return '32GB';
  if (name.includes('16GB') || name.includes('16 GB')) return '16GB';
  if (name.includes('8GB') || name.includes('8 GB')) return '8GB';
  return '';
}

function getProductStorage(product: Product): string {
  if (product.metadata?.storage) {
    return normalizeStorageDisplay(product.metadata.storage);
  }
  const name = product.name;
  if (/256\s*GB/i.test(name)) return '256GB SSD';
  if (/512\s*GB/i.test(name)) return '512GB SSD';
  if (/1\s*TB/i.test(name)) return '1TB SSD';
  if (/2\s*TB/i.test(name)) return '2TB SSD';
  if (/128\s*GB/i.test(name)) return '128GB SSD';
  return '';
}

export default function StoreScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();
  const route = useRoute<StoreRouteProp>();
  const insets = useSafeAreaInsets();
  const { colors: themeColors, isDark } = useTheme();
  const { isAuthenticated } = useAuth();
  const addToCart = useAddToCart();
  const { retryCartSync } = useCartSyncState();

  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<{ id: string; name?: string | undefined } | null>(
    null,
  );
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [showSortPicker, setShowSortPicker] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [filters, setFilters] = useState<FilterState>({
    minPrice: '',
    maxPrice: '',
    stockOnly: false,
    brand: undefined,
    ram: undefined,
    storage: undefined,
  });

  const [offset, setOffset] = useState(0);
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (route.params?.categoryId) {
      setSelectedCategory({
        id: route.params.categoryId,
        name: route.params.categoryName,
      });
      setOffset(0);
      setAllProducts([]);
    }
  }, [route.params]);

  const params: Record<string, any> = {
    limit: PAGE_SIZE,
    offset,
  };
  if (selectedCategory) {
    params.categoryId = selectedCategory.id;
  }
  if (filters.minPrice) {
    params.minPrice = parseFloat(filters.minPrice);
  }
  if (filters.maxPrice) {
    params.maxPrice = parseFloat(filters.maxPrice);
  }
  if (filters.stockOnly) {
    params.inStock = true;
  }
  if (appliedSearch) {
    params.search = filters.brand ? `${appliedSearch} ${filters.brand}` : appliedSearch;
  } else if (filters.brand) {
    params.search = filters.brand;
  }

  const { data, isLoading, isRefetching, refetch, error } = useProducts(params);
  const { data: filterFacets } = useProductFilters();

  const total = data?.total ?? 0;
  const rawProducts = data?.products ?? [];
  const hasMore = allProducts.length < total;

  const displayProducts = useMemo(() => {
    const prods = data?.products ?? [];
    return offset === 0 ? prods : [...allProducts, ...prods];
  }, [offset, data?.products, allProducts]);

  const { brandCounts, ramCounts, storageCounts } = useMemo(() => {
    const bCounts: Record<string, number> = {};
    const rCounts: Record<string, number> = {};
    const sCounts: Record<string, number> = {};

    displayProducts.forEach((p) => {
      const b = getProductBrand(p).toLowerCase();
      if (b) bCounts[b] = (bCounts[b] || 0) + 1;

      const r = getProductRam(p).toLowerCase();
      if (r) rCounts[r] = (rCounts[r] || 0) + 1;

      const s = getProductStorage(p).toLowerCase();
      if (s) sCounts[s] = (sCounts[s] || 0) + 1;
    });

    return { brandCounts: bCounts, ramCounts: rCounts, storageCounts: sCounts };
  }, [displayProducts]);

  const filteredProducts = useMemo(() => {
    return displayProducts.filter((p) => {
      if (filters.brand) {
        const b = getProductBrand(p).toLowerCase();
        if (b !== filters.brand.toLowerCase()) return false;
      }
      if (filters.ram) {
        const r = getProductRam(p).toLowerCase();
        if (r !== filters.ram.toLowerCase()) return false;
      }
      if (filters.storage) {
        const s = getProductStorage(p).toLowerCase();
        if (s !== filters.storage.toLowerCase()) return false;
      }
      return true;
    });
  }, [displayProducts, filters.brand, filters.ram, filters.storage]);

  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      const priceA = typeof a.price === 'number' ? a.price : parseFloat(a.price as string);
      const priceB = typeof b.price === 'number' ? b.price : parseFloat(b.price as string);

      if (sortBy === 'price_asc') return priceA - priceB;
      if (sortBy === 'price_desc') return priceB - priceA;
      return 0;
    });
  }, [filteredProducts, sortBy]);

  const handleSearch = () => {
    setOffset(0);
    setAllProducts([]);
    setAppliedSearch(searchQuery.trim());
  };

  const handleLoadMore = () => {
    if (hasMore && !isLoading) {
      setAllProducts((prev) => {
        const existing = new Set(prev.map((p) => p.id));
        const newProducts = rawProducts.filter((p) => !existing.has(p.id));
        return [...prev, ...newProducts];
      });
      setOffset((prev) => prev + PAGE_SIZE);
    }
  };

  const handleRefresh = useCallback(() => {
    setOffset(0);
    setAllProducts([]);
    refetch();
  }, [refetch]);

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

  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0) +
    (filters.stockOnly ? 1 : 0) +
    (filters.brand ? 1 : 0) +
    (filters.ram ? 1 : 0) +
    (filters.storage ? 1 : 0);

  const clearAllFilters = () => {
    setSelectedCategory(null);
    setFilters({
      minPrice: '',
      maxPrice: '',
      stockOnly: false,
      brand: undefined,
      ram: undefined,
      storage: undefined,
    });
    setOffset(0);
    setAllProducts([]);
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <ProductCard
      product={item}
      layout={viewMode}
      width={viewMode === 'grid' ? '48%' : undefined}
      style={viewMode === 'list' ? styles.listCardWrapper : undefined}
      onPress={() => navigateToProduct(item.id)}
      onAddToCart={() => handleQuickAddToCart(item)}
    />
  );

  const renderFooter = () => {
    if (!hasMore || rawProducts.length === 0) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.accentDefault} />
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accentDefault} />
          <Text style={styles.loadingText}>Loading inspection bench...</Text>
        </View>
      );
    }
    if (error) {
      return (
        <DataErrorView
          error={error}
          onRetry={() => {
            setOffset(0);
            void refetch();
          }}
          style={{ marginTop: 40 }}
        />
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconCircle}>
          <Laptop size={32} color={colors.accentDefault} weight="light" />
        </View>
        <Text style={styles.emptyTitle}>No matching laptops found</Text>
        <Text style={styles.emptySubtitle}>
          {appliedSearch || activeFilterCount > 0
            ? 'Try adjusting your search query or clearing active filters'
            : 'Check back soon for freshly tested inventory batches'}
        </Text>
        {(appliedSearch || activeFilterCount > 0) && (
          <Button
            title="Reset All Filters"
            onPress={() => {
              setSearchQuery('');
              setAppliedSearch('');
              clearAllFilters();
            }}
            variant="outline"
            size="sm"
            style={{ marginTop: spacing.md }}
          />
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 12), backgroundColor: themeColors.bgCanvas }]}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
              borderColor: colors.borderHairline,
              shadowOpacity: isDark ? 0.35 : 0.06,
            },
          ]}
        >
          <MagnifyingGlass size={18} color={colors.textMuted} weight="regular" />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search models, specs, budget..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearchQuery('');
                setAppliedSearch('');
                setOffset(0);
                setAllProducts([]);
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <XCircle size={18} color={colors.textMuted} weight="fill" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.searchActionBtn, { backgroundColor: colors.primary }]}
            onPress={handleSearch}
            activeOpacity={0.8}
          >
            <MagnifyingGlass size={16} color="#FFFFFF" weight="bold" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tactile Filter Pills Row (Sort, Filters, Brands, View Mode) */}
      <View style={styles.filterPillsRow}>
        {/* Sort Pill */}
        <TouchableOpacity
          style={[
            styles.tactileFilterPill,
            {
              backgroundColor: showSortPicker ? colors.primary : isDark ? '#1A1D1C' : '#FFFFFF',
              borderColor: showSortPicker ? colors.primary : colors.borderHairline,
            },
          ]}
          onPress={() => setShowSortPicker(!showSortPicker)}
          activeOpacity={0.8}
        >
          <ArrowsDownUp
            size={14}
            color={showSortPicker ? '#FFFFFF' : colors.textPrimary}
            weight="bold"
          />
          <Text
            style={[
              styles.tactileFilterText,
              { color: showSortPicker ? '#FFFFFF' : colors.textPrimary },
            ]}
          >
            Sort ▾
          </Text>
        </TouchableOpacity>

        {/* Filters Pill */}
        <TouchableOpacity
          style={[
            styles.tactileFilterPill,
            {
              backgroundColor: activeFilterCount > 0 ? colors.primary : isDark ? '#1A1D1C' : '#FFFFFF',
              borderColor: activeFilterCount > 0 ? colors.primary : colors.borderHairline,
            },
          ]}
          onPress={() => setShowFilterModal(true)}
          activeOpacity={0.8}
        >
          <Faders
            size={14}
            color={activeFilterCount > 0 ? '#FFFFFF' : colors.textPrimary}
            weight="bold"
          />
          <Text
            style={[
              styles.tactileFilterText,
              { color: activeFilterCount > 0 ? '#FFFFFF' : colors.textPrimary },
            ]}
          >
            Filters ▾
          </Text>
          {activeFilterCount > 0 && (
            <View style={styles.pillCountDot}>
              <Text style={styles.pillCountText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Brands Pill */}
        <TouchableOpacity
          style={[
            styles.tactileFilterPill,
            {
              backgroundColor: filters.brand ? colors.primary : isDark ? '#1A1D1C' : '#FFFFFF',
              borderColor: filters.brand ? colors.primary : colors.borderHairline,
            },
          ]}
          onPress={() => setShowFilterModal(true)}
          activeOpacity={0.8}
        >
          <Laptop
            size={14}
            color={filters.brand ? '#FFFFFF' : colors.textPrimary}
            weight="regular"
          />
          <Text
            style={[
              styles.tactileFilterText,
              { color: filters.brand ? '#FFFFFF' : colors.textPrimary },
            ]}
          >
            {filters.brand ? filters.brand.toUpperCase() : 'Brands ▾'}
          </Text>
        </TouchableOpacity>

        {/* View Mode Toggle (Grid vs List) */}
        <TouchableOpacity
          style={[
            styles.viewModeBtn,
            {
              backgroundColor: isDark ? '#1A1D1C' : '#FFFFFF',
              borderColor: colors.borderHairline,
            },
          ]}
          onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}
        >
          {viewMode === 'grid' ? (
            <ListDashes size={18} color={colors.textPrimary} weight="bold" />
          ) : (
            <SquaresFour size={18} color={colors.textPrimary} weight="bold" />
          )}
        </TouchableOpacity>
      </View>

      {/* Active Category Pill if routed from Category */}
      {selectedCategory && (
        <View style={styles.activeCategoryPill}>
          <FolderSimple size={13} color={colors.accentDefault} weight="regular" />
          <Text style={styles.activeCategoryText} numberOfLines={1}>
            CATEGORY: {selectedCategory.name?.toUpperCase() || selectedCategory.id}
          </Text>
          <TouchableOpacity
            onPress={() => {
              setSelectedCategory(null);
              setOffset(0);
              setAllProducts([]);
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <X size={13} color={colors.accentDefault} weight="bold" />
          </TouchableOpacity>
        </View>
      )}

      {/* Sort Options Strip */}
      {showSortPicker && (
        <View style={styles.sortPicker}>
          {SORT_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[styles.sortOption, sortBy === option.value && styles.sortOptionActive]}
              onPress={() => {
                setSortBy(option.value);
                setShowSortPicker(false);
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.sortOptionText,
                  sortBy === option.value && styles.sortOptionTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Results Count & Bench Metrics Row */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>
          [ {sortedProducts.length} {sortedProducts.length === 1 ? 'UNIT' : 'UNITS'} TESTED & CERTIFIED ]
        </Text>
        {activeFilterCount > 0 && (
          <TouchableOpacity onPress={clearAllFilters} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
            <Text style={styles.clearAllText}>RESET ALL</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <View style={styles.activeFiltersContainer}>
          <FlatList
            data={[
              filters.brand ? { key: 'brand', label: filters.brand.toUpperCase() } : null,
              filters.ram ? { key: 'ram', label: filters.ram } : null,
              filters.storage ? { key: 'storage', label: filters.storage } : null,
              filters.minPrice
                ? { key: 'minPrice', label: `MIN ₹${Number(filters.minPrice).toLocaleString('en-IN')}` }
                : null,
              filters.maxPrice
                ? { key: 'maxPrice', label: `MAX ₹${Number(filters.maxPrice).toLocaleString('en-IN')}` }
                : null,
              filters.stockOnly ? { key: 'stock', label: 'READY FOR DISPATCH' } : null,
            ].filter(Boolean) as { key: string; label: string }[]}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.key}
            renderItem={({ item }) => (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{item.label}</Text>
                <TouchableOpacity
                  onPress={() => {
                    setFilters((prev) => ({
                      ...prev,
                      [item.key === 'stock' ? 'stockOnly' : item.key]:
                        item.key === 'stock' ? false : '',
                    }));
                  }}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                >
                  <X size={11} color={colors.accentDefault} weight="bold" />
                </TouchableOpacity>
              </View>
            )}
            contentContainerStyle={styles.activeFiltersList}
          />
        </View>
      )}

      {/* Inventory List / Grid */}
      <FlatList
        key={viewMode}
        data={sortedProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'grid' ? 2 : 1}
        columnWrapperStyle={viewMode === 'grid' ? styles.productRow : undefined}
        contentContainerStyle={[
          styles.productGrid,
          { paddingBottom: Math.max(insets.bottom + 90, 110) },
        ]}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor={colors.accentDefault}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Filter Modal */}
      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        currentFilters={filters}
        onApply={(newFilters) => {
          setFilters(newFilters);
          setOffset(0);
          setAllProducts([]);
        }}
        brandCounts={brandCounts}
        ramCounts={ramCounts}
        storageCounts={storageCounts}
        dynamicFacets={filterFacets}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  searchContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    paddingLeft: 12,
    paddingRight: 5,
    height: 48,
    gap: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
  },
  searchActionBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    gap: 8,
  },
  tactileFilterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    shadowOpacity: 0.05,
    elevation: 1,
  },
  tactileFilterText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pillCountDot: {
    backgroundColor: '#FFFFFF',
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  pillCountText: {
    color: colors.primary,
    fontSize: 9,
    fontWeight: '800',
  },
  viewModeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
  actionButton: {
    width: 42,
    height: 42,
    borderRadius: radius.xs,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  actionButtonActive: {
    backgroundColor: colors.accentSubtle,
    borderColor: colors.accentDefault,
  },
  filterBadge: {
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
  filterBadgeText: {
    color: '#FFFFFF',
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
  },
  sortPicker: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs + 2,
    gap: spacing.sm,
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  sortOption: {
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: radius.xs,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  sortOptionActive: {
    backgroundColor: colors.accentDefault,
    borderColor: colors.accentDefault,
  },
  sortOptionText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  sortOptionTextActive: {
    color: '#FFFFFF',
  },
  activeCategoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    borderRadius: radius.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    marginHorizontal: spacing.lg,
    marginTop: spacing.xs,
    gap: 6,
  },
  activeCategoryText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    maxWidth: 220,
  },
  resultsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs + 4,
    paddingBottom: spacing.xs,
  },
  resultsText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.textMuted,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  clearAllText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.3,
  },
  activeFiltersContainer: {
    paddingVertical: spacing.xs,
  },
  activeFiltersList: {
    paddingHorizontal: spacing.lg,
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: radius.xs,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    gap: 4,
  },
  chipText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  productGrid: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  productRow: {
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  listCardWrapper: {
    marginBottom: spacing.sm,
  },
  footer: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 80,
    gap: spacing.md,
  },
  loadingText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: radius.xs,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptySubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
