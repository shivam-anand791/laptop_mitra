import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChartLineUp,
  Receipt,
  Laptop,
  Megaphone,
  CheckCircle,
  Truck,
  XCircle,
  PencilSimple,
  ShieldCheck,
  ArrowLeft,
  Check,
} from 'phosphor-react-native';
import { MainStackNavigationProp } from '../../navigation/types';
import { colors, radii, typography } from '../../theme/tokens';
import { formatIndianRupees } from '../../utils/account-helpers';

type AdminTab = 'dashboard' | 'orders' | 'inventory' | 'broadcast';

interface MockAdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  city: string;
  total: number;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  itemsCount: number;
  date: string;
}

interface MockInventoryItem {
  id: string;
  serialId: string;
  model: string;
  grade: 'A+' | 'A' | 'B';
  specs: string;
  price: number;
  stock: number;
  isActive: boolean;
}

const INITIAL_ORDERS: MockAdminOrder[] = [
  {
    id: 'ord-101',
    orderNumber: 'LM-2026-8841',
    customerName: 'Aarav Sharma',
    customerPhone: '+91 98112 44321',
    city: 'New Delhi (Connaught Place)',
    total: 38500,
    status: 'CONFIRMED',
    itemsCount: 1,
    date: 'Today, 14:22',
  },
  {
    id: 'ord-102',
    orderNumber: 'LM-2026-8840',
    customerName: 'Priya Iyer',
    customerPhone: '+91 97412 88123',
    city: 'Bengaluru (Koramangala)',
    total: 62000,
    status: 'SHIPPED',
    itemsCount: 2,
    date: 'Today, 11:05',
  },
  {
    id: 'ord-103',
    orderNumber: 'LM-2026-8839',
    customerName: 'Vikram Mehta',
    customerPhone: '+91 98200 12948',
    city: 'Mumbai (Andheri East)',
    total: 44000,
    status: 'PENDING',
    itemsCount: 1,
    date: 'Today, 09:40',
  },
  {
    id: 'ord-104',
    orderNumber: 'LM-2026-8835',
    customerName: 'Deepak Verma',
    customerPhone: '+91 98991 33219',
    city: 'Gurugram (Cyber City)',
    total: 28500,
    status: 'DELIVERED',
    itemsCount: 1,
    date: 'Yesterday',
  },
];

const INITIAL_INVENTORY: MockInventoryItem[] = [
  {
    id: 'inv-1',
    serialId: 'LM-0457',
    model: 'Lenovo ThinkPad T14 Gen 2',
    grade: 'A+',
    specs: 'Intel Core i5 11th Gen • 16GB RAM • 512GB NVMe',
    price: 38500,
    stock: 6,
    isActive: true,
  },
  {
    id: 'inv-2',
    serialId: 'LM-0389',
    model: 'Apple MacBook Air M1',
    grade: 'A+',
    specs: 'Apple M1 8-Core • 8GB Unified • 256GB SSD',
    price: 49999,
    stock: 4,
    isActive: true,
  },
  {
    id: 'inv-3',
    serialId: 'LM-0512',
    model: 'Dell Latitude 7420 Carbon',
    grade: 'A',
    specs: 'Intel Core i7 11th Gen • 16GB RAM • 512GB SSD',
    price: 42000,
    stock: 2,
    isActive: true,
  },
  {
    id: 'inv-4',
    serialId: 'LM-0294',
    model: 'HP EliteBook 840 G8',
    grade: 'B',
    specs: 'Intel Core i5 11th Gen • 16GB RAM • 256GB SSD',
    price: 32500,
    stock: 8,
    isActive: true,
  },
];

export default function AdminPanelScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  // Orders State
  const [orders, setOrders] = useState<MockAdminOrder[]>(INITIAL_ORDERS);
  const [orderSearch, setOrderSearch] = useState('');

  // Inventory State
  const [inventory, setInventory] = useState<MockInventoryItem[]>(INITIAL_INVENTORY);
  const [editingItem, setEditingItem] = useState<MockInventoryItem | null>(null);
  const [newPrice, setNewPrice] = useState('');

  // Broadcast Notification State
  const [broadcastTarget, setBroadcastTarget] = useState<'ALL' | 'CARTS' | 'B2B'>('ALL');
  const [broadcastChannel, setBroadcastChannel] = useState<'PUSH' | 'SMS' | 'EMAIL'>('PUSH');
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleUpdateOrderStatus = (orderId: string, nextStatus: MockAdminOrder['status']) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    );
    Alert.alert('Status Updated', `Order ${orderId} marked as ${nextStatus}`);
  };

  const handleSavePrice = () => {
    if (!editingItem) return;
    const priceNum = parseInt(newPrice.replace(/\D/g, ''), 10);
    if (isNaN(priceNum) || priceNum <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid price in INR.');
      return;
    }
    setInventory((prev) =>
      prev.map((i) => (i.id === editingItem.id ? { ...i, price: priceNum } : i)),
    );
    setEditingItem(null);
    setNewPrice('');
    Alert.alert('Price Updated', `Price for ${editingItem.model} updated to ${formatIndianRupees(priceNum)}`);
  };

  const handleToggleInventoryActive = (itemId: string) => {
    setInventory((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, isActive: !i.isActive } : i)),
    );
  };

  const handleSendBroadcast = () => {
    if (!broadcastTitle.trim() || !broadcastBody.trim()) {
      Alert.alert('Required Fields', 'Please enter both announcement title and body.');
      return;
    }
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      Alert.alert(
        'Broadcast Dispatched',
        `Announcement sent via ${broadcastChannel} to target group [${broadcastTarget}]. Received by 1,420 citizens.`,
      );
      setBroadcastTitle('');
      setBroadcastBody('');
    }, 1200);
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 12) }]}>
      {/* Top Admin Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ArrowLeft size={18} color={colors.textPrimary} weight="bold" />
          </TouchableOpacity>
          <View style={styles.badgePill}>
            <ShieldCheck size={12} color={colors.accentDefault} weight="fill" />
            <Text style={styles.badgeText}>BENCH COMMAND // OPERATIONAL CONTROL</Text>
          </View>
        </View>
        <Text style={styles.title}>Admin Panel</Text>
      </View>

      {/* Utility-First Dense Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'dashboard' && styles.tabButtonActive]}
          onPress={() => setActiveTab('dashboard')}
          activeOpacity={0.8}
        >
          <ChartLineUp size={15} color={activeTab === 'dashboard' ? colors.paperWhite : colors.textSecondary} weight="bold" />
          <Text style={[styles.tabText, activeTab === 'dashboard' && styles.tabTextActive]}>
            DASHBOARD
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'orders' && styles.tabButtonActive]}
          onPress={() => setActiveTab('orders')}
          activeOpacity={0.8}
        >
          <Receipt size={15} color={activeTab === 'orders' ? colors.paperWhite : colors.textSecondary} weight="bold" />
          <Text style={[styles.tabText, activeTab === 'orders' && styles.tabTextActive]}>
            ORDERS ({orders.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'inventory' && styles.tabButtonActive]}
          onPress={() => setActiveTab('inventory')}
          activeOpacity={0.8}
        >
          <Laptop size={15} color={activeTab === 'inventory' ? colors.paperWhite : colors.textSecondary} weight="bold" />
          <Text style={[styles.tabText, activeTab === 'inventory' && styles.tabTextActive]}>
            FLEET ({inventory.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'broadcast' && styles.tabButtonActive]}
          onPress={() => setActiveTab('broadcast')}
          activeOpacity={0.8}
        >
          <Megaphone size={15} color={activeTab === 'broadcast' ? colors.paperWhite : colors.textSecondary} weight="bold" />
          <Text style={[styles.tabText, activeTab === 'broadcast' && styles.tabTextActive]}>
            BROADCAST
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab 1: Dashboard */}
      {activeTab === 'dashboard' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {/* KPI Grid */}
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>TODAY&apos;S GMV (INR)</Text>
              <Text style={styles.kpiValue}>₹4,82,500</Text>
              <Text style={styles.kpiSub}>8 orders • +14.2% vs yesterday</Text>
            </View>

            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>ACTIVE PIPELINE</Text>
              <Text style={styles.kpiValue}>14 Orders</Text>
              <Text style={styles.kpiSub}>3 pending • 5 packed • 6 in transit</Text>
            </View>

            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>CERTIFIED INVENTORY</Text>
              <Text style={styles.kpiValue}>68 Units</Text>
              <Text style={styles.kpiSub}>50+ Diagnostic Checked & Ready</Text>
            </View>

            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>PENDING MITRA PAYOUTS</Text>
              <Text style={styles.kpiValue}>₹12,450</Text>
              <Text style={styles.kpiSub}>4 affiliate withdrawals queued</Text>
            </View>
          </View>

          {/* Operational Engine Health */}
          <View style={styles.sectionCard}>
            <Text style={styles.cardHeaderTitle}>BENCH RUNTIME SUBSYSTEMS</Text>
            <View style={styles.healthRow}>
              <View style={styles.healthItem}>
                <CheckCircle size={14} color={colors.verifiedDefault} weight="fill" />
                <Text style={styles.healthLabel}>Razorpay Live SDK: HEALTHY</Text>
              </View>
              <View style={styles.healthItem}>
                <CheckCircle size={14} color={colors.verifiedDefault} weight="fill" />
                <Text style={styles.healthLabel}>Delhi-NCR Postal Engine: ACTIVE</Text>
              </View>
              <View style={styles.healthItem}>
                <CheckCircle size={14} color={colors.verifiedDefault} weight="fill" />
                <Text style={styles.healthLabel}>50-Point Diagnostic Sync: OPTIMAL</Text>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.sectionCard}>
            <Text style={styles.cardHeaderTitle}>OPERATIONAL COMMANDS</Text>
            <View style={styles.actionButtonGroup}>
              <TouchableOpacity
                style={styles.quickCommandBtn}
                onPress={() => setActiveTab('orders')}
                activeOpacity={0.8}
              >
                <Receipt size={16} color={colors.textPrimary} weight="bold" />
                <Text style={styles.quickCommandText}>Process Pending Orders</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickCommandBtn}
                onPress={() => setActiveTab('inventory')}
                activeOpacity={0.8}
              >
                <Laptop size={16} color={colors.textPrimary} weight="bold" />
                <Text style={styles.quickCommandText}>Update Fleet Pricing</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickCommandBtn}
                onPress={() => setActiveTab('broadcast')}
                activeOpacity={0.8}
              >
                <Megaphone size={16} color={colors.textPrimary} weight="bold" />
                <Text style={styles.quickCommandText}>Dispatch Push Notification</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      )}

      {/* Tab 2: Orders */}
      {activeTab === 'orders' && (
        <View style={styles.tabContainer}>
          <View style={styles.filterBar}>
            <TextInput
              style={styles.denseSearchInput}
              placeholder="Search by order # or customer..."
              placeholderTextColor={colors.textMuted}
              value={orderSearch}
              onChangeText={setOrderSearch}
            />
          </View>

          <FlatList
            data={orders.filter(
              (o) =>
                o.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) ||
                o.customerName.toLowerCase().includes(orderSearch.toLowerCase()),
            )}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View style={styles.denseOrderCard}>
                <View style={styles.denseOrderHeader}>
                  <View style={{ gap: 2 }}>
                    <Text style={styles.denseOrderNumber}>#{item.orderNumber}</Text>
                    <Text style={styles.denseCustomer}>{item.customerName} • {item.city}</Text>
                  </View>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusPillText}>{item.status}</Text>
                  </View>
                </View>

                <View style={styles.denseOrderMeta}>
                  <Text style={styles.denseOrderDate}>{item.date} • {item.itemsCount} Unit(s)</Text>
                  <Text style={styles.denseOrderTotal}>{formatIndianRupees(item.total)}</Text>
                </View>

                {/* 1-Tap Status Changer Buttons */}
                <View style={styles.statusChangeRow}>
                  <TouchableOpacity
                    style={[styles.statusBtn, item.status === 'CONFIRMED' && styles.statusBtnActive]}
                    onPress={() => handleUpdateOrderStatus(item.id, 'CONFIRMED')}
                    activeOpacity={0.8}
                  >
                    <Check size={12} color={colors.textPrimary} weight="bold" />
                    <Text style={styles.statusBtnText}>Confirm</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.statusBtn, item.status === 'SHIPPED' && styles.statusBtnActive]}
                    onPress={() => handleUpdateOrderStatus(item.id, 'SHIPPED')}
                    activeOpacity={0.8}
                  >
                    <Truck size={12} color={colors.textPrimary} weight="bold" />
                    <Text style={styles.statusBtnText}>Ship</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.statusBtn, item.status === 'DELIVERED' && styles.statusBtnActive]}
                    onPress={() => handleUpdateOrderStatus(item.id, 'DELIVERED')}
                    activeOpacity={0.8}
                  >
                    <CheckCircle size={12} color={colors.verifiedDefault} weight="bold" />
                    <Text style={[styles.statusBtnText, { color: colors.verifiedDefault }]}>Delivered</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.statusCancelBtn}
                    onPress={() => handleUpdateOrderStatus(item.id, 'CANCELLED')}
                    activeOpacity={0.8}
                  >
                    <XCircle size={12} color={colors.danger} weight="bold" />
                    <Text style={[styles.statusBtnText, { color: colors.danger }]}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </View>
      )}

      {/* Tab 3: Inventory */}
      {activeTab === 'inventory' && (
        <View style={styles.tabContainer}>
          <FlatList
            data={inventory}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View style={styles.inventoryCard}>
                <View style={styles.inventoryHeader}>
                  <View style={styles.inventoryTagRow}>
                    <Text style={styles.serialTag}>[SERIAL: {item.serialId}]</Text>
                    <View style={styles.gradeBadge}>
                      <Text style={styles.gradeText}>GRADE {item.grade}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleToggleInventoryActive(item.id)}
                    style={[styles.activePill, !item.isActive && styles.inactivePill]}
                  >
                    <Text style={[styles.activeText, !item.isActive && styles.inactiveText]}>
                      {item.isActive ? 'IN STOCK' : 'OFFLINE'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.inventoryModel}>{item.model}</Text>
                <Text style={styles.inventorySpecs}>{item.specs}</Text>

                <View style={styles.inventoryFooter}>
                  <Text style={styles.inventoryPrice}>{formatIndianRupees(item.price)}</Text>
                  <TouchableOpacity
                    style={styles.editPriceBtn}
                    onPress={() => {
                      setEditingItem(item);
                      setNewPrice(String(item.price));
                    }}
                    activeOpacity={0.8}
                  >
                    <PencilSimple size={13} color={colors.textPrimary} weight="bold" />
                    <Text style={styles.editPriceText}>Edit Price</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </View>
      )}

      {/* Tab 4: Broadcast */}
      {activeTab === 'broadcast' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <View style={styles.sectionCard}>
            <Text style={styles.cardHeaderTitle}>DISPATCH TARGET GROUP</Text>
            <View style={styles.targetButtonGroup}>
              <TouchableOpacity
                style={[styles.targetBtn, broadcastTarget === 'ALL' && styles.targetBtnActive]}
                onPress={() => setBroadcastTarget('ALL')}
              >
                <Text style={[styles.targetBtnText, broadcastTarget === 'ALL' && styles.targetBtnTextActive]}>
                  All Citizens (1,420)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.targetBtn, broadcastTarget === 'CARTS' && styles.targetBtnActive]}
                onPress={() => setBroadcastTarget('CARTS')}
              >
                <Text style={[styles.targetBtnText, broadcastTarget === 'CARTS' && styles.targetBtnTextActive]}>
                  Pending Carts (68)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.targetBtn, broadcastTarget === 'B2B' && styles.targetBtnActive]}
                onPress={() => setBroadcastTarget('B2B')}
              >
                <Text style={[styles.targetBtnText, broadcastTarget === 'B2B' && styles.targetBtnTextActive]}>
                  Corporate Fleet Leads (24)
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.cardHeaderTitle, { marginTop: 12 }]}>DISPATCH CHANNEL</Text>
            <View style={styles.targetButtonGroup}>
              <TouchableOpacity
                style={[styles.targetBtn, broadcastChannel === 'PUSH' && styles.targetBtnActive]}
                onPress={() => setBroadcastChannel('PUSH')}
              >
                <Text style={[styles.targetBtnText, broadcastChannel === 'PUSH' && styles.targetBtnTextActive]}>
                  App Push Notification
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.targetBtn, broadcastChannel === 'SMS' && styles.targetBtnActive]}
                onPress={() => setBroadcastChannel('SMS')}
              >
                <Text style={[styles.targetBtnText, broadcastChannel === 'SMS' && styles.targetBtnTextActive]}>
                  Transactional SMS
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.cardHeaderTitle, { marginTop: 12 }]}>ANNOUNCEMENT TITLE</Text>
            <TextInput
              style={styles.broadcastInput}
              placeholder="e.g. Flash Batch: ThinkPad T14 Gen 2 Just Landed"
              placeholderTextColor={colors.textMuted}
              value={broadcastTitle}
              onChangeText={setBroadcastTitle}
            />

            <Text style={[styles.cardHeaderTitle, { marginTop: 10 }]}>MESSAGE BODY</Text>
            <TextInput
              style={[styles.broadcastInput, { minHeight: 80 }]}
              placeholder="Enter transmission message for device notification..."
              placeholderTextColor={colors.textMuted}
              value={broadcastBody}
              onChangeText={setBroadcastBody}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={[styles.sendBroadcastBtn, isSending && { opacity: 0.5 }]}
              onPress={handleSendBroadcast}
              disabled={isSending}
              activeOpacity={0.85}
            >
              <Megaphone size={16} color={colors.paperWhite} weight="bold" />
              <Text style={styles.sendBroadcastBtnText}>
                {isSending ? 'DISPATCHING TO NETWORK...' : 'SEND OPERATIONAL BROADCAST'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* Edit Price Modal */}
      {editingItem && (
        <Modal visible={!!editingItem} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Update Asset Price</Text>
              <Text style={styles.modalSubtitle}>{editingItem.model} ({editingItem.serialId})</Text>

              <Text style={styles.inputLabel}>NEW PRICE (INR)</Text>
              <TextInput
                style={styles.modalInput}
                value={newPrice}
                onChangeText={setNewPrice}
                keyboardType="number-pad"
                placeholder="e.g. 38500"
                placeholderTextColor={colors.textMuted}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setEditingItem(null)}
                >
                  <Text style={styles.modalCancelText}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleSavePrice}
                >
                  <Text style={styles.modalSaveText}>SAVE PRICE</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
    backgroundColor: colors.pageBg,
    gap: 4,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backButton: {
    padding: 4,
    minHeight: 44,
    justifyContent: 'center',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.cardBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  badgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.6,
  },
  title: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    minHeight: 44,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: colors.accentDefault,
  },
  tabText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  tabTextActive: {
    color: colors.accentDefault,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 14,
    gap: 14,
  },
  tabContainer: {
    flex: 1,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    minWidth: '46%',
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 12,
    gap: 4,
  },
  kpiLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  kpiValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  kpiSub: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
  },
  sectionCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 10,
  },
  cardHeaderTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  healthRow: {
    gap: 8,
  },
  healthItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  healthLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textPrimary,
  },
  actionButtonGroup: {
    gap: 8,
  },
  quickCommandBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
  },
  quickCommandText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  filterBar: {
    padding: 10,
    backgroundColor: colors.pageBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  denseSearchInput: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 10,
    minHeight: 40,
    color: colors.textPrimary,
  },
  listContent: {
    padding: 12,
    gap: 10,
  },
  denseOrderCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 12,
    gap: 8,
  },
  denseOrderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  denseOrderNumber: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  denseCustomer: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusPill: {
    backgroundColor: colors.pageBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  statusPillText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  denseOrderMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: 6,
  },
  denseOrderDate: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
  },
  denseOrderTotal: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  statusChangeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  statusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: radii.xs,
    minHeight: 36,
  },
  statusBtnActive: {
    backgroundColor: colors.cardBg,
    borderColor: colors.accentDefault,
  },
  statusBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  statusCancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: radii.xs,
    minHeight: 36,
    marginLeft: 'auto',
  },
  inventoryCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 12,
    gap: 6,
  },
  inventoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inventoryTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  serialTag: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  gradeBadge: {
    backgroundColor: colors.pageBg,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  gradeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  activePill: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.verifiedDefault,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.xs,
  },
  activeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.verifiedDefault,
  },
  inactivePill: {
    borderColor: colors.textMuted,
  },
  inactiveText: {
    color: colors.textMuted,
  },
  inventoryModel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  inventorySpecs: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.textSecondary,
  },
  inventoryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: 8,
    marginTop: 4,
  },
  inventoryPrice: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  editPriceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: radii.xs,
    minHeight: 36,
  },
  editPriceText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  targetButtonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  targetBtn: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radii.xs,
    minHeight: 40,
    justifyContent: 'center',
  },
  targetBtnActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  targetBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  targetBtnTextActive: {
    color: colors.paperWhite,
  },
  broadcastInput: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: colors.textPrimary,
    minHeight: 44,
  },
  sendBroadcastBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accentDefault,
    borderRadius: radii.xs,
    paddingVertical: 12,
    marginTop: 10,
    minHeight: 48,
  },
  sendBroadcastBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 20,
    width: '100%',
    maxWidth: 360,
    gap: 10,
  },
  modalTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  modalSubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  inputLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    marginTop: 4,
  },
  modalInput: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 10,
    fontFamily: typography.fontFamilies.mono,
    fontSize: 14,
    color: colors.textPrimary,
    minHeight: 44,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  modalCancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  modalCancelText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  modalSaveBtn: {
    backgroundColor: colors.accentDefault,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.xs,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSaveText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
  },
});
