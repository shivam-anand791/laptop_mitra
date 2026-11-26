import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import {
  MagnifyingGlass,
  XCircle,
  Copy,
  Check,
  Laptop,
  Truck,
  ArrowRight,
  FileText,
  ArrowsCounterClockwise,
  Receipt,
} from 'phosphor-react-native';
import { useOrders, useOrderCounts, useCancelOrder, useReorder } from '../../hooks/useApi';
import { Order } from '@laptopmitra/types';
import { MainStackNavigationProp } from '../../navigation/types';
import {
  getMobileStatusLabel,
  formatIndianRupees,
  getDeliveryEstimateText,
  canCancelOrder,
  canDownloadInvoice,
  StatusTabId,
  filterOrdersByStatus,
  filterOrdersBySearch,
} from '../../utils/account-helpers';
import { colors, radii, typography } from '../../theme/tokens';

const STATUS_TABS: { id: StatusTabId; label: string }[] = [
  { id: 'ALL', label: 'All Orders' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'DELIVERED', label: 'Delivered' },
  { id: 'CANCELLED', label: 'Cancelled' },
  { id: 'RETURNS', label: 'Returns' },
];

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function OrderHistoryScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();
  const { data: orders, isLoading, refetch, isRefetching } = useOrders();
  const { data: serverCounts, refetch: refetchCounts } = useOrderCounts();
  const cancelMutation = useCancelOrder();
  const reorderMutation = useReorder();

  const [selectedStatus, setSelectedStatus] = useState<StatusTabId>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      void refetch();
      void refetchCounts();
    }, [refetch, refetchCounts]),
  );

  const rawOrders = useMemo(() => (orders ?? []) as Order[], [orders]);

  // Derived counts for tabs
  const tabCounts = useMemo(() => {
    if (serverCounts) {
      return serverCounts;
    }
    const counts: Record<StatusTabId, number> = {
      ALL: rawOrders.length,
      IN_PROGRESS: 0,
      DELIVERED: 0,
      CANCELLED: 0,
      RETURNS: 0,
    };
    for (const o of rawOrders) {
      const norm = (o.status || '').toUpperCase();
      if (['PENDING', 'CONFIRMED', 'SHIPPING', 'SHIPPED'].includes(norm)) {
        counts.IN_PROGRESS += 1;
      } else if (norm === 'DELIVERED') {
        counts.DELIVERED += 1;
      } else if (norm === 'CANCELLED') {
        counts.CANCELLED += 1;
      }
      if ((o.returnStatus && o.returnStatus.toUpperCase() !== 'NONE') || norm === 'REFUNDED') {
        counts.RETURNS += 1;
      }
    }
    return counts;
  }, [serverCounts, rawOrders]);

  // Filtered orders based on selected tab and search query
  const filteredOrders = useMemo(() => {
    let result = filterOrdersByStatus(rawOrders, selectedStatus);
    result = filterOrdersBySearch(result, searchQuery);
    return result;
  }, [rawOrders, selectedStatus, searchQuery]);

  const handleCopyOrderNumber = (orderNumber: string, orderId: string) => {
    setCopiedOrderId(orderId);
    setTimeout(() => {
      setCopiedOrderId((prev) => (prev === orderId ? null : prev));
    }, 2000);
    Alert.alert('Order Number Copied', `#${orderNumber}`);
  };

  const handleCancel = (order: Order) => {
    Alert.alert(
      'Cancel Order',
      `Are you sure you want to cancel order #${order.orderNumber}?`,
      [
        { text: 'Keep Order', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            cancelMutation.mutate(order.id, {
              onSuccess: () => {
                Alert.alert('Order Cancelled', `Order #${order.orderNumber} has been successfully cancelled.`);
                void refetch();
                void refetchCounts();
              },
              onError: (err: any) => {
                Alert.alert('Cancellation Failed', err?.message || 'Unable to cancel this order.');
              },
            });
          },
        },
      ],
    );
  };

  const handleBuyAgain = (order: Order) => {
    reorderMutation.mutate(order.id, {
      onSuccess: () => {
        Alert.alert('Items Added', 'Order items have been re-added to your cart.', [
          { text: 'View Cart', onPress: () => navigation.navigate('MainTabs', { screen: 'Cart' }) },
          { text: 'OK', style: 'cancel' },
        ]);
      },
      onError: () => {
        const firstProductId = order.items?.[0]?.productId;
        if (firstProductId) {
          navigation.navigate('ProductDetail', { productId: firstProductId });
        } else {
          navigation.navigate('MainTabs', { screen: 'Store' });
        }
      },
    });
  };

  const renderOrder = ({ item }: { item: Order }) => {
    const statusCfg = getMobileStatusLabel(item.status, item.paymentStatus, item.returnStatus);
    const itemCount = item.items?.length ?? 0;
    const firstItem = item.items?.[0];
    const estimateText = getDeliveryEstimateText((item as any).estimatedDelivery);
    const canCancel = canCancelOrder(item.status);
    const canInvoice = canDownloadInvoice(item).canDownload;
    const isCopied = copiedOrderId === item.id;

    const primaryImage =
      firstItem?.product?.images?.find((img: any) => img.isPrimary)?.url ||
      firstItem?.product?.images?.[0]?.url;

    return (
      <View style={styles.orderCard}>
        {/* Card Header */}
        <View style={styles.orderHeader}>
          <View style={styles.orderMeta}>
            <View style={styles.orderNumberRow}>
              <Text style={styles.orderNumber}>#{item.orderNumber}</Text>
              <TouchableOpacity
                onPress={() => handleCopyOrderNumber(item.orderNumber, item.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.copyBtn}
              >
                {isCopied ? (
                  <Check size={14} color={colors.verifiedDefault} weight="bold" />
                ) : (
                  <Copy size={14} color={colors.textSecondary} weight="regular" />
                )}
              </TouchableOpacity>
            </View>
            <Text style={styles.orderDate}>{formatDate(item.createdAt)}</Text>
          </View>

          <View style={[styles.statusBadge, { borderColor: statusCfg.text }]}>
            <Text style={[styles.statusBadgeText, { color: statusCfg.text }]}>{statusCfg.label}</Text>
          </View>
        </View>

        {/* Product Row */}
        <TouchableOpacity
          style={styles.productRow}
          onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
          activeOpacity={0.8}
        >
          <View style={styles.thumbnailContainer}>
            {primaryImage ? (
              <Image source={{ uri: primaryImage }} style={styles.thumbnail} contentFit="contain" />
            ) : (
              <Laptop size={26} color={colors.textMuted} weight="light" />
            )}
            {itemCount > 1 ? (
              <View style={styles.itemCountBadge}>
                <Text style={styles.itemCountText}>+{itemCount - 1}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.productInfo}>
            <Text style={styles.productTitle} numberOfLines={2}>
              {firstItem?.product?.name || firstItem?.variantName || 'Certified Enterprise Laptop'}
            </Text>
            {firstItem?.variantName ? (
              <Text style={styles.variantSpecs} numberOfLines={1}>
                {firstItem.variantName}
                {firstItem.quantity ? ` • Qty: ${firstItem.quantity}` : ''}
              </Text>
            ) : null}
            <View style={styles.estimateRow}>
              <Truck size={14} color={colors.textSecondary} weight="regular" />
              <Text style={styles.estimateText} numberOfLines={1}>
                {item.trackingNumber ? `AWB: ${item.trackingNumber}` : estimateText}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Price & Summary */}
        <View style={styles.priceRow}>
          <Text style={styles.paymentMethodText}>
            {item.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Prepaid (Razorpay)'}
            {item.paymentStatus === 'COMPLETED' ? ' • Paid' : ''}
          </Text>
          <Text style={styles.orderTotal}>{formatIndianRupees(item.finalAmount)}</Text>
        </View>

        {/* Quick Actions Row */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.primaryActionBtn}
            onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryActionBtnText}>Track & Details</Text>
            <ArrowRight size={14} color={colors.paperWhite} weight="bold" />
          </TouchableOpacity>

          {canInvoice ? (
            <TouchableOpacity
              style={styles.secondaryActionBtn}
              onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
              activeOpacity={0.8}
            >
              <FileText size={14} color={colors.textPrimary} weight="bold" />
              <Text style={styles.secondaryActionBtnText}>Invoice</Text>
            </TouchableOpacity>
          ) : null}

          {canCancel ? (
            <TouchableOpacity
              style={styles.cancelActionBtn}
              onPress={() => handleCancel(item)}
              activeOpacity={0.8}
              disabled={cancelMutation.isPending}
            >
              <Text style={styles.cancelActionBtnText}>Cancel</Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={styles.secondaryActionBtn}
            onPress={() => handleBuyAgain(item)}
            activeOpacity={0.8}
            disabled={reorderMutation.isPending}
          >
            <ArrowsCounterClockwise size={14} color={colors.textPrimary} weight="bold" />
            <Text style={styles.secondaryActionBtnText}>Buy Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (isLoading && rawOrders.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accentDefault} />
        <Text style={styles.loadingText}>Fetching order manifest...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MagnifyingGlass size={16} color={colors.textMuted} weight="bold" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by order # or laptop..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            autoCorrect={false}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <XCircle size={16} color={colors.textSecondary} weight="fill" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.tabBarWrapper}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={STATUS_TABS}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.tabBar}
          renderItem={({ item }) => {
            const isActive = selectedStatus === item.id;
            const count = tabCounts[item.id] ?? 0;
            return (
              <TouchableOpacity
                style={[styles.tabChip, isActive && styles.tabChipActive]}
                onPress={() => setSelectedStatus(item.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabChipText, isActive && styles.tabChipTextActive]}>
                  {item.label}
                </Text>
                {count > 0 ? (
                  <View style={[styles.tabBadge, isActive && styles.tabBadgeActive]}>
                    <Text style={[styles.tabBadgeText, isActive && styles.tabBadgeTextActive]}>
                      {count}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Orders List / Empty State */}
      {filteredOrders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Receipt size={48} color={colors.textMuted} weight="light" />
          <Text style={styles.emptyTitle}>
            {searchQuery ? 'No matching orders found' : 'No orders in this category'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery
              ? `No results for "${searchQuery}". Try searching with a different order number or model.`
              : 'Browse our catalog of certified enterprise refurbished laptops.'}
          </Text>
          {searchQuery ? (
            <TouchableOpacity
              style={styles.emptyActionBtn}
              onPress={() => {
                setSearchQuery('');
                setSelectedStatus('ALL');
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.emptyActionBtnText}>Clear Search & Filters</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.emptyActionBtn}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Store' })}
              activeOpacity={0.8}
            >
              <Text style={styles.emptyActionBtnText}>Explore Certified Laptops</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          renderItem={renderOrder}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                void refetch();
                void refetchCounts();
              }}
              tintColor={colors.accentDefault}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.pageBg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 12,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: colors.pageBg,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 12,
    minHeight: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    color: colors.textPrimary,
  },
  tabBarWrapper: {
    backgroundColor: colors.pageBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
    paddingBottom: 8,
  },
  tabBar: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.xs,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    minHeight: 44,
  },
  tabChipActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  tabChipText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  tabChipTextActive: {
    color: colors.paperWhite,
  },
  tabBadge: {
    backgroundColor: colors.pageBg,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 2,
  },
  tabBadgeActive: {
    backgroundColor: colors.cardBg,
  },
  tabBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  tabBadgeTextActive: {
    color: colors.textPrimary,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  orderCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 12,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
    paddingBottom: 8,
  },
  orderMeta: {
    gap: 2,
  },
  orderNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  orderNumber: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  copyBtn: {
    padding: 2,
  },
  orderDate: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.xs,
    borderWidth: 1,
    backgroundColor: colors.pageBg,
  },
  statusBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  productRow: {
    flexDirection: 'row',
    gap: 12,
  },
  thumbnailContainer: {
    width: 64,
    height: 64,
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  itemCountBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: colors.textPrimary,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
  },
  itemCountText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.paperWhite,
  },
  productInfo: {
    flex: 1,
    gap: 3,
  },
  productTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 18,
  },
  variantSpecs: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  estimateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  estimateText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: 8,
  },
  paymentMethodText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
  orderTotal: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentDefault,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.xs,
    minHeight: 44,
  },
  primaryActionBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.4,
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radii.xs,
    minHeight: 44,
  },
  secondaryActionBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cancelActionBtn: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.danger,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radii.xs,
    minHeight: 44,
    justifyContent: 'center',
  },
  cancelActionBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.danger,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyActionBtn: {
    backgroundColor: colors.accentDefault,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.xs,
    marginTop: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  emptyActionBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.5,
  },
});
