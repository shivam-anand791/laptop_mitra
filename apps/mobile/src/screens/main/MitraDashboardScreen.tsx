import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
  Linking,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import {
  ShareNetwork,
  Wallet,
  Bank,
  QrCode,
  ArrowUpRight,
  LockSimple,
  Star,
  Clock,
  WhatsappLogo,
  CheckCircle,
  WarningCircle,
  PencilSimple,
  Info,
} from 'phosphor-react-native';
import {
  useReferralStats,
  usePayoutDetails,
  useSavePayoutDetails,
  useRequestWithdrawal,
  useProfile,
} from '../../hooks/useApi';
import { useAuth } from '../../providers/AuthProvider';
import { MainStackNavigationProp } from '../../navigation/types';
import { formatIndianRupees } from '../../utils/account-helpers';
import { colors, radii, typography } from '../../theme/tokens';

const TIER_CONFIG = {
  BASIC: {
    label: 'Basic Citizen Tier',
    commission: '₹500 / order',
    qualification: '0 - 4 Successful Deliveries',
    color: colors.textPrimary,
    bgColor: colors.pageBg,
  },
  GOLD: {
    label: 'Gold Fleet Partner',
    commission: '₹750 / order + Priority Support',
    qualification: '5 - 19 Successful Deliveries',
    color: colors.accentDefault,
    bgColor: colors.cardBg,
  },
  PLATINUM: {
    label: 'Platinum Enterprise Ambassador',
    commission: '₹1,000 / order + Dedicated Fleet Rep',
    qualification: '20+ Successful Deliveries',
    color: colors.verifiedDefault,
    bgColor: colors.cardBg,
  },
};

type DashboardTab = 'overview' | 'payouts' | 'history';

const MINIMUM_WITHDRAWAL = 500;

export default function MitraDashboardScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();
  const { isAuthenticated, isGuest } = useAuth();
  const { data: profile } = useProfile();
  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
    isRefetching: isRefetchingStats,
  } = useReferralStats();

  const {
    data: payoutDetails,
    refetch: refetchPayout,
  } = usePayoutDetails();

  const savePayoutMutation = useSavePayoutDetails();
  const withdrawMutation = useRequestWithdrawal();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');

  // Payout Details Form State
  const [isEditingPayout, setIsEditingPayout] = useState(false);
  const [payoutMethod, setPayoutMethod] = useState<'bank' | 'upi'>('bank');
  const [bankName, setBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [upiId, setUpiId] = useState('');

  // Withdrawal Modal State
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('500');

  useFocusEffect(
    useCallback(() => {
      void refetchStats();
      void refetchPayout();
    }, [refetchStats, refetchPayout]),
  );

  const handleRefresh = async () => {
    await Promise.all([refetchStats(), refetchPayout()]);
  };

  const referralCode = stats?.referralCode || profile?.referralCode || '';
  const tierKey = (stats?.referralTier || profile?.referralTier || 'BASIC') as keyof typeof TIER_CONFIG;

  const availableBalance = Number(stats?.availableBalance ?? 0);
  const reservedEarnings = Number(stats?.referralReserved ?? 0);
  const totalWithdrawn = Number(stats?.referralWithdrawn ?? 0);
  const totalEarned = Number(stats?.referralEarnings ?? profile?.referralEarnings ?? 0);
  const referredCount = Number(stats?.referredUsersCount ?? 0);
  const clickCount = Number(stats?.referralLinkClickedCount ?? profile?.referralLinkClickedCount ?? 0);
  const payoutHistory = Array.isArray(stats?.payoutHistory) ? stats.payoutHistory : [];

  const handleShareCode = async () => {
    try {
      await Share.share({
        message: `Use my LaptopMitra referral code ${referralCode} to get ₹500 off certified refurbished enterprise laptops! https://laptopmitra.com?ref=${referralCode}`,
      });
    } catch {}
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `Get ₹500 discount on 50-point certified laptops with 1-year warranty on LaptopMitra using code: ${referralCode}\nhttps://laptopmitra.com?ref=${referralCode}`,
    );
    Linking.openURL(`https://api.whatsapp.com/send?text=${text}`).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  const handleOpenWithdrawModal = () => {
    if (availableBalance < MINIMUM_WITHDRAWAL) {
      Alert.alert(
        'Minimum Balance Required',
        `A minimum verified balance of ₹${MINIMUM_WITHDRAWAL} is required to request payout.`,
      );
      return;
    }
    if (!payoutDetails?.configured) {
      Alert.alert('Setup Required', 'Please configure your bank account or UPI ID first.', [
        { text: 'Setup Payout', onPress: () => setActiveTab('payouts') },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }
    setWithdrawAmount(String(Math.min(availableBalance, 5000)));
    setIsWithdrawModalOpen(true);
  };

  const handleConfirmWithdrawal = () => {
    const amountNum = parseFloat(withdrawAmount);
    if (isNaN(amountNum) || amountNum < MINIMUM_WITHDRAWAL) {
      Alert.alert('Invalid Amount', `Minimum withdrawal amount is ₹${MINIMUM_WITHDRAWAL}.`);
      return;
    }
    if (amountNum > availableBalance) {
      Alert.alert(
        'Insufficient Balance',
        `You cannot withdraw more than your available balance (${formatIndianRupees(availableBalance)}).`,
      );
      return;
    }

    withdrawMutation.mutate(amountNum, {
      onSuccess: () => {
        setIsWithdrawModalOpen(false);
        Alert.alert(
          'Withdrawal Submitted',
          `Your payout request for ${formatIndianRupees(amountNum)} has been submitted. Funds will be credited after admin review within 2-3 business days.`,
        );
      },
      onError: (err: any) => {
        Alert.alert('Withdrawal Failed', err?.message || 'Could not process withdrawal request.');
      },
    });
  };

  const handleSavePayout = () => {
    if (payoutMethod === 'bank') {
      if (!accountNumber.trim() || !accountHolderName.trim() || !ifscCode.trim()) {
        Alert.alert('Required Fields', 'Please complete all bank fields.');
        return;
      }
    } else {
      if (!upiId.trim() || !upiId.includes('@')) {
        Alert.alert('Invalid UPI ID', 'Please enter a valid UPI VPA (e.g. name@okaxis).');
        return;
      }
    }

    savePayoutMutation.mutate(
      {
        payoutMethod,
        bankName: payoutMethod === 'bank' ? bankName.trim() || undefined : undefined,
        accountHolderName: payoutMethod === 'bank' ? accountHolderName.trim() || undefined : undefined,
        accountNumber: payoutMethod === 'bank' ? accountNumber.trim() || undefined : undefined,
        ifscCode: payoutMethod === 'bank' ? ifscCode.trim() || undefined : undefined,
        upiId: payoutMethod === 'upi' ? upiId.trim() || undefined : undefined,
      },
      {
        onSuccess: () => {
          setIsEditingPayout(false);
          Alert.alert('Payout Linked', 'Your payout destination has been securely saved.');
          void refetchPayout();
        },
        onError: (err: any) => {
          Alert.alert('Save Failed', err?.message || 'Unable to save payout details.');
        },
      },
    );
  };

  if (!isAuthenticated || isGuest) {
    return (
      <View style={styles.centered}>
        <View style={styles.emptyIconCircle}>
          <LockSimple size={36} color={colors.accentDefault} weight="regular" />
        </View>
        <Text style={styles.emptyTitle}>Mitra Affiliate Network</Text>
        <Text style={styles.emptySubtitle}>
          Sign in to access your referral code, track commissions, and request bank/UPI disbursements.
        </Text>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('Auth' as any)}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryBtnText}>SIGN IN / REGISTER</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (statsLoading && !stats) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accentDefault} />
        <Text style={styles.loadingText}>Connecting to Mitra Ledger...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Navigation Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'overview' && styles.tabItemActive]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[styles.tabItemText, activeTab === 'overview' && styles.tabItemTextActive]}>
            OVERVIEW
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'payouts' && styles.tabItemActive]}
          onPress={() => setActiveTab('payouts')}
        >
          <Text style={[styles.tabItemText, activeTab === 'payouts' && styles.tabItemTextActive]}>
            PAYOUT SETUP
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'history' && styles.tabItemActive]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[styles.tabItemText, activeTab === 'history' && styles.tabItemTextActive]}>
            HISTORY ({payoutHistory.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetchingStats}
            onRefresh={handleRefresh}
            tintColor={colors.accentDefault}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'overview' && (
          <>
            {/* Referral Code Share Card */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>YOUR MITRA REFERRAL CODE</Text>
              <View style={styles.codeRow}>
                <View style={styles.codeBox}>
                  <Text style={styles.codeText}>{referralCode || 'MITRA'}</Text>
                </View>
                <TouchableOpacity style={styles.shareButton} onPress={handleShareCode} activeOpacity={0.85}>
                  <ShareNetwork size={16} color={colors.paperWhite} weight="bold" />
                  <Text style={styles.shareButtonText}>SHARE</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.whatsAppButton}
                onPress={handleShareWhatsApp}
                activeOpacity={0.8}
              >
                <WhatsappLogo size={18} color={colors.verifiedDefault} weight="fill" />
                <Text style={styles.whatsAppButtonText}>Share with Network on WhatsApp</Text>
              </TouchableOpacity>
            </View>

            {/* Tier Progression Contract Notice (Specification Item 10) */}
            <View style={styles.tierNoticeCard}>
              <View style={styles.tierNoticeHeader}>
                <Info size={16} color={colors.accentDefault} weight="bold" />
                <Text style={styles.tierNoticeTitle}>TIER PROGRESSION CONTRACT STATUS</Text>
              </View>
              <Text style={styles.tierNoticeBody}>
                Tiers (BASIC / GOLD / PLATINUM) are modeled in schema for future volume commissions. Tier progression logic is labeled as:
              </Text>
              <View style={styles.tierStatusTag}>
                <Text style={styles.tierStatusTagText}>
                  [TIER PROGRESSION: DESIGN CONTRACT // NOT YET IMPLEMENTED IN SMART CONTRACTS]
                </Text>
              </View>

              {/* Tiers Visual Layout */}
              <View style={styles.tiersContainer}>
                {(Object.keys(TIER_CONFIG) as Array<keyof typeof TIER_CONFIG>).map((key) => {
                  const cfg = TIER_CONFIG[key];
                  const isCurrent = key === tierKey;
                  return (
                    <View key={key} style={[styles.tierRowItem, isCurrent && styles.tierRowItemActive]}>
                      <View style={styles.tierRowHeader}>
                        <Star size={14} color={cfg.color} weight={isCurrent ? 'fill' : 'bold'} />
                        <Text style={[styles.tierRowName, { color: cfg.color }]}>{cfg.label}</Text>
                        {isCurrent && (
                          <View style={styles.currentTierPill}>
                            <Text style={styles.currentTierText}>CURRENT</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.tierCommission}>{cfg.commission}</Text>
                      <Text style={styles.tierQualification}>{cfg.qualification}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Available Balance & Withdraw Card */}
            <View style={styles.card}>
              <View style={styles.balanceHeader}>
                <View style={{ gap: 2 }}>
                  <Text style={styles.sectionTitle}>AVAILABLE BALANCE</Text>
                  <Text style={styles.balanceAmount}>{formatIndianRupees(availableBalance)}</Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.withdrawBtn,
                    availableBalance < MINIMUM_WITHDRAWAL && styles.withdrawBtnDisabled,
                  ]}
                  onPress={handleOpenWithdrawModal}
                  activeOpacity={0.85}
                  disabled={availableBalance < MINIMUM_WITHDRAWAL}
                >
                  <ArrowUpRight size={16} color={colors.paperWhite} weight="bold" />
                  <Text style={styles.withdrawBtnText}>WITHDRAW</Text>
                </TouchableOpacity>
              </View>

              {reservedEarnings > 0 && (
                <View style={styles.reservedRow}>
                  <Clock size={14} color={colors.textSecondary} weight="regular" />
                  <Text style={styles.reservedText}>
                    {formatIndianRupees(reservedEarnings)} reserved during 7-day buyer replacement window
                  </Text>
                </View>
              )}
            </View>

            {/* Stats Grid */}
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{formatIndianRupees(totalEarned)}</Text>
                <Text style={styles.statLabel}>Lifetime Earned</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{formatIndianRupees(totalWithdrawn)}</Text>
                <Text style={styles.statLabel}>Total Disbursed</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{referredCount}</Text>
                <Text style={styles.statLabel}>Completed Orders</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{clickCount}</Text>
                <Text style={styles.statLabel}>Link Touchpoints</Text>
              </View>
            </View>

            {/* How Commission Works */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>MITRA REWARD PROTOCOL</Text>
              <View style={styles.protocolList}>
                <View style={styles.protocolItem}>
                  <Text style={styles.protocolNum}>01</Text>
                  <Text style={styles.protocolText}>
                    Share your unique referral code with individuals or corporate buyers.
                  </Text>
                </View>
                <View style={styles.protocolItem}>
                  <Text style={styles.protocolNum}>02</Text>
                  <Text style={styles.protocolText}>
                    Buyers receive instant ₹500 discount on 50-point certified laptops.
                  </Text>
                </View>
                <View style={styles.protocolItem}>
                  <Text style={styles.protocolNum}>03</Text>
                  <Text style={styles.protocolText}>
                    You receive direct referral commission, credited directly to Bank or UPI after replacement window.
                  </Text>
                </View>
              </View>
            </View>
          </>
        )}

        {activeTab === 'payouts' && (
          <View style={styles.tabContent}>
            <View style={styles.card}>
              <View style={styles.payoutStatusHeader}>
                {payoutDetails?.configured ? (
                  <CheckCircle size={22} color={colors.verifiedDefault} weight="fill" />
                ) : (
                  <WarningCircle size={22} color={colors.accentDefault} weight="fill" />
                )}
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.payoutStatusTitle}>
                    {payoutDetails?.configured ? 'Payout Destination Configured' : 'No Payout Method Linked'}
                  </Text>
                  <Text style={styles.payoutStatusSubtitle}>
                    {payoutDetails?.configured
                      ? 'Funds are credited directly to your saved bank account or UPI ID.'
                      : 'Set up your destination below to enable verified payouts.'}
                  </Text>
                </View>
              </View>

              {payoutDetails?.configured && !isEditingPayout && (
                <View style={styles.configuredDetailsBox}>
                  {payoutDetails.bankName && (
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>BANK</Text>
                      <Text style={styles.detailValue}>{payoutDetails.bankName}</Text>
                    </View>
                  )}
                  {payoutDetails.accountNumberMasked && (
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>ACCOUNT NUMBER</Text>
                      <Text style={styles.detailValue}>{payoutDetails.accountNumberMasked}</Text>
                    </View>
                  )}
                  {payoutDetails.ifscCodeMasked && (
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>IFSC CODE</Text>
                      <Text style={styles.detailValue}>{payoutDetails.ifscCodeMasked}</Text>
                    </View>
                  )}
                  {payoutDetails.upiIdMasked && (
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>UPI VPA</Text>
                      <Text style={styles.detailValue}>{payoutDetails.upiIdMasked}</Text>
                    </View>
                  )}
                  <TouchableOpacity
                    style={styles.editPayoutBtn}
                    onPress={() => setIsEditingPayout(true)}
                    activeOpacity={0.8}
                  >
                    <PencilSimple size={15} color={colors.textPrimary} weight="bold" />
                    <Text style={styles.editPayoutBtnText}>Update Payout Method</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {(!payoutDetails?.configured || isEditingPayout) && (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>LINK PAYOUT DESTINATION</Text>

                <View style={styles.methodSwitcher}>
                  <TouchableOpacity
                    style={[styles.methodBtn, payoutMethod === 'bank' && styles.methodBtnActive]}
                    onPress={() => setPayoutMethod('bank')}
                  >
                    <Bank size={16} color={payoutMethod === 'bank' ? colors.paperWhite : colors.textPrimary} weight="bold" />
                    <Text style={[styles.methodBtnText, payoutMethod === 'bank' && styles.methodBtnTextActive]}>
                      BANK ACCOUNT
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.methodBtn, payoutMethod === 'upi' && styles.methodBtnActive]}
                    onPress={() => setPayoutMethod('upi')}
                  >
                    <QrCode size={16} color={payoutMethod === 'upi' ? colors.paperWhite : colors.textPrimary} weight="bold" />
                    <Text style={[styles.methodBtnText, payoutMethod === 'upi' && styles.methodBtnTextActive]}>
                      UPI ID
                    </Text>
                  </TouchableOpacity>
                </View>

                {payoutMethod === 'bank' ? (
                  <View style={styles.formGroup}>
                    <Text style={styles.inputLabel}>ACCOUNT HOLDER FULL NAME</Text>
                    <TextInput
                      style={styles.formInput}
                      value={accountHolderName}
                      onChangeText={setAccountHolderName}
                      placeholder="As printed on bank passbook"
                      placeholderTextColor={colors.textMuted}
                    />
                    <Text style={styles.inputLabel}>BANK NAME</Text>
                    <TextInput
                      style={styles.formInput}
                      value={bankName}
                      onChangeText={setBankName}
                      placeholder="e.g. HDFC Bank, ICICI Bank, SBI"
                      placeholderTextColor={colors.textMuted}
                    />
                    <Text style={styles.inputLabel}>ACCOUNT NUMBER</Text>
                    <TextInput
                      style={styles.formInput}
                      value={accountNumber}
                      onChangeText={setAccountNumber}
                      keyboardType="number-pad"
                      placeholder="Enter bank account number"
                      placeholderTextColor={colors.textMuted}
                    />
                    <Text style={styles.inputLabel}>IFSC CODE</Text>
                    <TextInput
                      style={styles.formInput}
                      value={ifscCode}
                      onChangeText={(t) => setIfscCode(t.toUpperCase())}
                      autoCapitalize="characters"
                      placeholder="e.g. HDFC0001234"
                      placeholderTextColor={colors.textMuted}
                    />
                  </View>
                ) : (
                  <View style={styles.formGroup}>
                    <Text style={styles.inputLabel}>UPI ID (VPA)</Text>
                    <TextInput
                      style={styles.formInput}
                      value={upiId}
                      onChangeText={setUpiId}
                      placeholder="e.g. yourname@okaxis"
                      placeholderTextColor={colors.textMuted}
                      autoCapitalize="none"
                    />
                  </View>
                )}

                <TouchableOpacity
                  style={styles.savePayoutBtn}
                  onPress={handleSavePayout}
                  disabled={savePayoutMutation.isPending}
                  activeOpacity={0.85}
                >
                  {savePayoutMutation.isPending ? (
                    <ActivityIndicator size="small" color={colors.paperWhite} />
                  ) : (
                    <Text style={styles.savePayoutBtnText}>SAVE & VERIFY DESTINATION</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {activeTab === 'history' && (
          <View style={styles.tabContent}>
            {payoutHistory.length === 0 ? (
              <View style={styles.emptyHistoryCard}>
                <Wallet size={36} color={colors.textMuted} weight="light" />
                <Text style={styles.emptyTitle}>No Disbursed Payouts Yet</Text>
                <Text style={styles.emptySubtitle}>
                  Commission payouts will appear here once requested and reviewed.
                </Text>
              </View>
            ) : (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>TRANSACTION LOG</Text>
                {payoutHistory.map((item: any, idx: number) => (
                  <View key={item.id || idx} style={styles.historyRow}>
                    <View style={{ gap: 2 }}>
                      <Text style={styles.historyAmount}>{formatIndianRupees(item.amount)}</Text>
                      <Text style={styles.historyDate}>
                        {new Date(item.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </Text>
                    </View>
                    <View style={styles.historyStatusPill}>
                      <Text style={styles.historyStatusText}>{item.status}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Withdrawal Modal */}
      <Modal visible={isWithdrawModalOpen} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Request Payout</Text>
            <Text style={styles.modalSubtitle}>
              Available balance: {formatIndianRupees(availableBalance)}
            </Text>

            <Text style={styles.inputLabel}>WITHDRAWAL AMOUNT (INR)</Text>
            <TextInput
              style={styles.formInput}
              value={withdrawAmount}
              onChangeText={setWithdrawAmount}
              keyboardType="number-pad"
              placeholder="e.g. 1000"
              placeholderTextColor={colors.textMuted}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsWithdrawModalOpen(false)}
              >
                <Text style={styles.modalCancelText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleConfirmWithdrawal}
                disabled={withdrawMutation.isPending}
              >
                {withdrawMutation.isPending ? (
                  <ActivityIndicator size="small" color={colors.paperWhite} />
                ) : (
                  <Text style={styles.modalSaveText}>CONFIRM PAYOUT</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.pageBg,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: radii.sm,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  primaryBtn: {
    backgroundColor: colors.accentDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.5,
  },
  loadingText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 12,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    minHeight: 44,
    justifyContent: 'center',
  },
  tabItemActive: {
    borderBottomColor: colors.accentDefault,
  },
  tabItemText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  tabItemTextActive: {
    color: colors.accentDefault,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
    paddingBottom: 40,
  },
  tabContent: {
    gap: 14,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 10,
  },
  sectionTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  codeRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  codeBox: {
    flex: 1,
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  codeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 16,
    minHeight: 48,
    justifyContent: 'center',
  },
  shareButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.5,
  },
  whatsAppButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingVertical: 10,
    minHeight: 44,
    marginTop: 4,
  },
  whatsAppButtonText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  tierNoticeCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 8,
  },
  tierNoticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tierNoticeTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.6,
  },
  tierNoticeBody: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  tierStatusTag: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    borderRadius: radii.xs,
    padding: 8,
  },
  tierStatusTagText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    textAlign: 'center',
  },
  tiersContainer: {
    gap: 8,
    marginTop: 4,
  },
  tierRowItem: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 10,
    gap: 2,
  },
  tierRowItemActive: {
    borderColor: colors.textPrimary,
  },
  tierRowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tierRowName: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  currentTierPill: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
    marginLeft: 'auto',
  },
  currentTierText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.verifiedDefault,
  },
  tierCommission: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  tierQualification: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceAmount: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  withdrawBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  withdrawBtnDisabled: {
    opacity: 0.4,
  },
  withdrawBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
  },
  reservedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: 8,
  },
  reservedText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
    flex: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 12,
    gap: 2,
  },
  statValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  statLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
  protocolList: {
    gap: 8,
  },
  protocolItem: {
    flexDirection: 'row',
    gap: 10,
  },
  protocolNum: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '800',
    color: colors.accentDefault,
  },
  protocolText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 16,
  },
  payoutStatusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  payoutStatusTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  payoutStatusSubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 15,
  },
  configuredDetailsBox: {
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: 10,
    gap: 6,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
  },
  detailValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  editPayoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    paddingVertical: 8,
    minHeight: 44,
    marginTop: 6,
  },
  editPayoutBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  methodSwitcher: {
    flexDirection: 'row',
    gap: 8,
  },
  methodBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    paddingVertical: 10,
    minHeight: 44,
  },
  methodBtnActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  methodBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  methodBtnTextActive: {
    color: colors.paperWhite,
  },
  formGroup: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    marginTop: 4,
  },
  formInput: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 12,
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.textPrimary,
    minHeight: 44,
  },
  savePayoutBtn: {
    backgroundColor: colors.accentDefault,
    borderRadius: radii.xs,
    paddingVertical: 12,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
    marginTop: 6,
  },
  savePayoutBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.5,
  },
  emptyHistoryCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  historyAmount: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  historyDate: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
  },
  historyStatusPill: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.verifiedDefault,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.xs,
  },
  historyStatusText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.verifiedDefault,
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
