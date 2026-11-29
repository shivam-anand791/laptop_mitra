import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  User,
  Receipt,
  ArrowsCounterClockwise,
  Laptop,
  Wrench,
  MapPin,
  CreditCard,
  Tag,
  Wallet,
  Bell,
  LockKey,
  Question,
  ChatTeardropText,
  Sparkle,
  Buildings,
  Phone,
  WhatsappLogo,
  ShieldCheck,
  FileText,
  LockSimple,
  Info,
  SignOut,
  Trash,
  Palette,
  CaretRight,
  DeviceMobile,
  Sun,
  Moon,
  Desktop,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useProfile, useSignoutEverywhere, useDeleteAccount } from '../../hooks/useApi';
import { useAuth } from '../../providers/AuthProvider';
import { MainStackNavigationProp } from '../../navigation/types';
import { API_BASE_URL, SUPPORT_PHONE, SUPPORT_PHONE_DISPLAY, WHATSAPP_NUMBER } from '../../config';
import CorporateQuoteModal from '../../components/CorporateQuoteModal';
import { colors, radii, typography } from '../../theme/tokens';
import { useTheme } from '../../theme/ThemeContext';

export default function AccountScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();
  const insets = useSafeAreaInsets();
  const { themeMode, resolvedTheme, isDark, colors: themeColors, setThemeMode } = useTheme();
  const { data: profile, isLoading } = useProfile();
  const {
    isAuthenticated,
    logout,
    isGuest,
    linkGuestAccount,
    firebaseUser,
    sendVerificationEmail,
    refreshAuthenticatedUser,
  } = useAuth();

  const signoutEverywhere = useSignoutEverywhere();
  const deleteAccount = useDeleteAccount();

  // Guest linking modal
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkEmail, setLinkEmail] = useState('');
  const [linkPassword, setLinkPassword] = useState('');
  const [linkName, setLinkName] = useState('');
  const [isLinking, setIsLinking] = useState(false);
  const [corporateModalVisible, setCorporateModalVisible] = useState(false);
  const [isVerificationPending, setIsVerificationPending] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState<string | null>(null);

  // Delete confirmation modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const handleVerificationAction = async (action: 'resend' | 'refresh') => {
    setIsVerificationPending(true);
    setVerificationMessage(null);
    try {
      if (action === 'refresh') {
        await refreshAuthenticatedUser();
        setVerificationMessage('Email verification status updated.');
      } else {
        const result = await sendVerificationEmail();
        setVerificationMessage(
          result.alreadyVerified
            ? 'Your email is already verified.'
            : 'Verification email sent to ' + firebaseUser?.email + '.',
        );
      }
    } catch (error) {
      setVerificationMessage(error instanceof Error ? error.message : 'Please try again shortly.');
    } finally {
      setIsVerificationPending(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Sign out of your account on this device?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  const handleSignoutEverywhere = () => {
    Alert.alert(
      'Sign Out Everywhere',
      'This will revoke all active sessions across all your mobile devices and browsers. Proceed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out Everywhere',
          style: 'destructive',
          onPress: () => {
            signoutEverywhere.mutate(undefined, {
              onSuccess: () => {
                Alert.alert('Sessions Revoked', 'You have been signed out from all devices.');
                logout();
              },
              onError: (err: any) => Alert.alert('Error', err?.message || 'Failed to revoke sessions'),
            });
          },
        },
      ],
    );
  };

  const handleDeleteAccount = () => {
    setDeleteConfirmText('');
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmText.trim() !== 'DELETE') {
      Alert.alert('Validation Error', 'You must type DELETE exactly to confirm.');
      return;
    }
    deleteAccount.mutate(undefined, {
      onSuccess: () => {
        setIsDeleteModalOpen(false);
        Alert.alert('Account Deleted', 'Your personal data has been erased.');
        logout();
      },
      onError: (err: any) => Alert.alert('Error', err?.message || 'Failed to delete account'),
    });
  };

  const handleLinkGuestSubmit = async () => {
    if (!linkEmail.trim() || !linkEmail.includes('@')) {
      Alert.alert('Validation Error', 'Please enter a valid email address.');
      return;
    }
    if (!linkPassword || linkPassword.length < 6) {
      Alert.alert('Validation Error', 'Password must be at least 6 characters.');
      return;
    }
    setIsLinking(true);
    try {
      await linkGuestAccount({
        email: linkEmail.trim(),
        password: linkPassword,
        name: linkName.trim() || undefined,
      });
      setIsLinkModalOpen(false);
      Alert.alert('Account Linked', 'Your guest account has been successfully linked and saved!');
    } catch (err: any) {
      Alert.alert('Linking Failed', err?.message || 'Failed to link account. Please try again.');
    } finally {
      setIsLinking(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accentDefault} />
      </View>
    );
  }

  const menuSections = [
    {
      title: 'ORDERS & FULFILLMENT',
      items: [
        { icon: Receipt, label: 'Order History & Tracking', route: 'OrderHistory' as const },
        { icon: ArrowsCounterClockwise, label: 'Returns & Replacement Manifest', route: 'ReturnsList' as const },
        { icon: Laptop, label: 'Registered Laptops & Diagnostic Certificates', route: 'MyLaptops' as const },
        { icon: Wrench, label: 'Bench Service Bookings', route: 'ServiceJobsList' as const },
        { icon: MapPin, label: 'Saved Delivery Addresses', route: 'AddressBook' as const },
      ],
    },
    {
      title: 'PAYMENTS & BENCH REWARDS',
      items: [
        { icon: CreditCard, label: 'Payment Ledger & Razorpay Receipts', route: 'PaymentHistory' as const },
        { icon: Tag, label: 'Available Coupons & Offers', route: 'MyCoupons' as const },
        { icon: Wallet, label: 'Mitra Affiliate Dashboard', route: 'MitraDashboard' as const },
      ],
    },
    {
      title: 'ACCOUNT CONFIGURATION',
      items: [
        { icon: User, label: 'Personal Information & Profile', route: 'Profile' as const },
        { icon: Bell, label: 'Dispatch & Price Drop Notifications', route: 'NotificationPreferences' as const },
        { icon: LockKey, label: 'Credential & Password Management', route: 'ChangePassword' as const },
      ],
    },
    {
      title: 'SPECIALIST ASSISTANCE & CARE',
      items: [
        { icon: Question, label: 'Bench Knowledge Base & Guides', route: 'HelpHome' as const },
        { icon: ChatTeardropText, label: 'My Support Tickets', route: 'TicketList' as const },
        { icon: Sparkle, label: 'Guided Troubleshooting Flow', route: 'GuidedSupportFlow' as const },
        {
          icon: Buildings,
          label: 'Corporate Leasing & Enterprise Fleet Quote',
          onPress: () => {
            setCorporateModalVisible(true);
          },
        },
        {
          icon: Phone,
          label: `Call Certified Specialist (${SUPPORT_PHONE_DISPLAY})`,
          onPress: () => {
            Linking.openURL(`tel:${SUPPORT_PHONE}`);
          },
        },
        {
          icon: WhatsappLogo,
          label: 'Specialist Chat on WhatsApp',
          onPress: () => {
            Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20LaptopMitra,%20I%20need%20assistance.`);
          },
        },
      ],
    },
    {
      title: 'BENCH POLICIES & COMPLIANCE',
      items: [
        { icon: ShieldCheck, label: '36-Month Buyback Guarantee', route: 'BuybackGuarantee' as const },
        { icon: FileText, label: 'Terms of Service', route: 'Terms' as const },
        { icon: LockSimple, label: 'Privacy & Data Protection Policy', route: 'Privacy' as const },
        { icon: Info, label: 'About LaptopMitra & Inspection Protocol', route: 'About' as const },
      ],
    },
    ...(__DEV__ || profile?.role === 'ADMIN'
      ? [
          {
            title: 'OPERATIONAL COMMAND & DEV TOOLS',
            items: [
              {
                icon: ShieldCheck,
                label: 'Bench Operational Admin Panel',
                route: 'AdminPanel' as const,
              },
              {
                icon: Palette,
                label: 'Certified Bench System Gallery',
                route: 'DesignSystemGallery' as const,
              },
            ],
          },
        ]
      : []),
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: themeColors.bgCanvas }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom + 90, 110) },
      ]}
    >
      {/* Dev API URL Banner */}
      {__DEV__ && (
        <View style={styles.devBanner}>
          <Text style={styles.devBannerText} numberOfLines={1}>
            [DEV NODE: {API_BASE_URL}]
          </Text>
        </View>
      )}

      {/* Guest Banner */}
      {isGuest && (
        <View style={styles.guestBanner}>
          <View style={styles.guestBannerLeft}>
            <Info size={18} color={colors.accentDefault} weight="bold" />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.guestBannerTitle}>Active Guest Session</Text>
              <Text style={styles.guestBannerSubtitle}>
                Save your addresses and orders across devices by linking your email.
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.guestBannerButton}
            onPress={() => setIsLinkModalOpen(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.guestBannerButtonText}>LINK ACCOUNT</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Verification Notice */}
      {!!firebaseUser?.email && !firebaseUser.emailVerified && (
        <View style={styles.verificationBanner}>
          <Text style={styles.verificationTitle}>EMAIL VERIFICATION REQUIRED</Text>
          <Text style={styles.verificationSubtitle}>
            Verification link sent to {firebaseUser.email}. Confirm to activate full warranty certificates.
          </Text>
          {verificationMessage ? <Text style={styles.verificationMessage}>{verificationMessage}</Text> : null}
          <View style={styles.verificationActions}>
            <TouchableOpacity
              style={styles.verificationButton}
              onPress={() => void handleVerificationAction('resend')}
              disabled={isVerificationPending}
            >
              {isVerificationPending ? (
                <ActivityIndicator color={colors.paperWhite} size="small" />
              ) : (
                <Text style={styles.verificationButtonText}>RESEND LINK</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.verificationRefreshButton}
              onPress={() => void handleVerificationAction('refresh')}
              disabled={isVerificationPending}
            >
              <Text style={styles.verificationRefreshText}>I VERIFIED</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Profile Summary Card (Styled as Video 00:08) */}
      {(isAuthenticated || isGuest) && (
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: themeColors.cardBg,
              borderColor: themeColors.borderHairline,
              shadowOpacity: isDark ? 0.35 : 0.08,
            },
          ]}
        >
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: isDark ? '#232725' : '#F2EFEB',
                borderColor: themeColors.borderHairline,
              },
            ]}
          >
            <User size={28} color={themeColors.primary} weight="regular" />
          </View>
          <View style={styles.profileInfo}>
            <View style={styles.profileNameRow}>
              <Text style={[styles.profileName, { color: themeColors.textPrimary }]}>
                {profile?.name || (isGuest ? 'Guest Shopper' : 'User Account')}
              </Text>
            </View>
            <View style={[styles.premiumBadge, { backgroundColor: themeColors.primary }]}>
              <Text style={styles.premiumBadgeStar}>★</Text>
              <Text style={styles.premiumBadgeText}>
                {profile?.referralTier ? `Mitra Affiliate • ${profile.referralTier.toUpperCase()}` : 'Premium Member'}
              </Text>
            </View>
            {profile?.email ? (
              <Text style={[styles.profileEmail, { color: themeColors.textMuted }]}>
                {profile.email}
              </Text>
            ) : null}
          </View>

          <TouchableOpacity
            style={styles.profileSeeAllBtn}
            onPress={() => (navigation as any).navigate('Profile')}
            activeOpacity={0.7}
          >
            <Text style={[styles.profileSeeAllText, { color: themeColors.accentDefault }]}>See All</Text>
            <Text style={[styles.profileSeeAllChevron, { color: themeColors.accentDefault }]}>›</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Appearance & Display Theme Card */}
      <View style={styles.menuSection}>
        <Text style={[styles.sectionTitle, { color: themeColors.accentDefault }]}>
          APPEARANCE & DISPLAY THEME
        </Text>
        <View
          style={[
            styles.themeCard,
            {
              backgroundColor: themeColors.cardBg,
              borderColor: themeColors.borderDefault,
              shadowOpacity: isDark ? 0.35 : 0.06,
            },
          ]}
        >
          <View style={styles.themeInfoRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.themeTitle, { color: themeColors.textPrimary }]}>
                Color Scheme
              </Text>
              <Text style={[styles.themeSubtitle, { color: themeColors.textMuted }]}>
                {themeMode === 'system'
                  ? `System Default (Active: ${resolvedTheme.toUpperCase()})`
                  : `${themeMode.toUpperCase()} Mode Active`}
              </Text>
            </View>
          </View>

          {/* Segmented 3-Way Pill Switcher */}
          <View
            style={[
              styles.segmentedContainer,
              {
                backgroundColor: themeColors.surfaceSubtle,
                borderColor: themeColors.borderHairline,
              },
            ]}
          >
            {(
              [
                { mode: 'light', label: 'Light', icon: Sun },
                { mode: 'dark', label: 'Dark', icon: Moon },
                { mode: 'system', label: 'System', icon: Desktop },
              ] as const
            ).map((opt) => {
              const isSelected = themeMode === opt.mode;
              const IconComp = opt.icon;
              return (
                <TouchableOpacity
                  key={opt.mode}
                  style={[
                    styles.segmentButton,
                    isSelected && [
                      styles.segmentButtonActive,
                      {
                        backgroundColor: themeColors.cardBg,
                        shadowColor: '#000000',
                        shadowOpacity: isDark ? 0.35 : 0.08,
                      },
                    ],
                  ]}
                  onPress={() => {
                    try {
                      void Haptics.selectionAsync();
                    } catch {}
                    void setThemeMode(opt.mode);
                  }}
                  activeOpacity={0.8}
                >
                  <IconComp
                    size={14}
                    color={isSelected ? themeColors.accentDefault : themeColors.textMuted}
                    weight={isSelected ? 'bold' : 'regular'}
                  />
                  <Text
                    style={[
                      styles.segmentLabel,
                      {
                        color: isSelected ? themeColors.accentDefault : themeColors.textMuted,
                        fontWeight: isSelected ? '700' : '500',
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      {/* Menu Sections */}
      {menuSections.map((section) => (
        <View key={section.title} style={styles.menuSection}>
          <Text style={[styles.sectionTitle, { color: themeColors.accentDefault }]}>
            {section.title}
          </Text>
          <View style={styles.menuCardsList}>
            {section.items.map((item) => {
              const IconComp = item.icon;
              return (
                <TouchableOpacity
                  key={item.label}
                  style={[
                    styles.tactileMenuCard,
                    {
                      backgroundColor: themeColors.cardBg,
                      borderColor: isDark ? 'rgba(255,255,255,0.08)' : themeColors.borderHairline,
                      shadowOpacity: isDark ? 0.35 : 0.06,
                    },
                  ]}
                  onPress={() => {
                    try {
                      void Haptics.selectionAsync();
                    } catch {}
                    if ('onPress' in item && typeof item.onPress === 'function') {
                      item.onPress();
                    } else if ('route' in item && item.route) {
                      if (
                        !isAuthenticated &&
                        !isGuest &&
                        [
                          'OrderHistory',
                          'ReturnsList',
                          'MyLaptops',
                          'ServiceJobsList',
                          'AddressBook',
                          'PaymentHistory',
                          'Profile',
                          'NotificationPreferences',
                          'ChangePassword',
                          'MitraDashboard',
                        ].includes(item.route)
                      ) {
                        Alert.alert('Login Required', 'Please sign in to access ' + item.label + '.', [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Login', onPress: () => navigation.navigate('Auth' as any) },
                        ]);
                        return;
                      }
                      (navigation as any).navigate(item.route);
                    }
                  }}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.menuIconBox,
                      {
                        backgroundColor: isDark ? 'rgba(255, 107, 43, 0.15)' : '#FFF3ED',
                      },
                    ]}
                  >
                    <IconComp size={18} color={themeColors.primary} weight="regular" />
                  </View>
                  <Text style={[styles.menuLabel, { color: themeColors.textPrimary }]} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <View
                    style={[
                      styles.chevronCircle,
                      {
                        backgroundColor: isDark ? '#232725' : '#F6F5F2',
                      },
                    ]}
                  >
                    <CaretRight size={13} color={themeColors.textMuted} weight="bold" />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}

      {/* Security & Multi-Device Sessions */}
      {(isAuthenticated || isGuest) && (
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>DEVICE SECURITY & VAULT</Text>
          <View style={styles.menuCard}>
            <TouchableOpacity
              style={[styles.menuRow, styles.menuRowBorder]}
              onPress={handleSignoutEverywhere}
              activeOpacity={0.7}
            >
              <DeviceMobile size={18} color={colors.textPrimary} weight="regular" style={styles.menuIcon} />
              <Text style={styles.menuLabel}>Revoke All Other Device Sessions</Text>
              <CaretRight size={14} color={colors.textMuted} weight="bold" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuRow}
              onPress={handleDeleteAccount}
              activeOpacity={0.7}
            >
              <Trash size={18} color={colors.danger} weight="regular" style={styles.menuIcon} />
              <Text style={[styles.menuLabel, { color: colors.danger }]}>Delete Account & Erase Data</Text>
              <CaretRight size={14} color={colors.danger} weight="bold" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Logout / Login Button */}
      {isAuthenticated || isGuest ? (
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.85}>
          <SignOut size={16} color={colors.danger} weight="bold" />
          <Text style={styles.logoutText}>SIGN OUT OF THIS DEVICE</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => navigation.navigate('Auth' as any)}
          activeOpacity={0.85}
        >
          <User size={16} color={colors.paperWhite} weight="bold" />
          <Text style={styles.loginText}>SIGN IN / CREATE ACCOUNT</Text>
        </TouchableOpacity>
      )}

      {/* Link Guest Modal */}
      <Modal visible={isLinkModalOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Link & Save Account</Text>
            <Text style={styles.modalSubtitle}>
              Permanently associate your guest session with an email and password.
            </Text>

            <Text style={styles.inputLabel}>FULL NAME</Text>
            <TextInput
              style={styles.modalInput}
              value={linkName}
              onChangeText={setLinkName}
              placeholder="Your full name"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
            <TextInput
              style={styles.modalInput}
              value={linkEmail}
              onChangeText={setLinkEmail}
              placeholder="name@company.com"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>SET PASSWORD</Text>
            <TextInput
              style={styles.modalInput}
              value={linkPassword}
              onChangeText={setLinkPassword}
              placeholder="••••••••"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsLinkModalOpen(false)}
                disabled={isLinking}
              >
                <Text style={styles.modalCancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleLinkGuestSubmit}
                disabled={isLinking}
              >
                {isLinking ? (
                  <ActivityIndicator size="small" color={colors.paperWhite} />
                ) : (
                  <Text style={styles.modalSaveBtnText}>SAVE ACCOUNT</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Modal */}
      <Modal visible={isDeleteModalOpen} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={[styles.modalTitle, { color: colors.danger }]}>Confirm Erasure</Text>
            <Text style={styles.modalSubtitle}>
              This will permanently delete your account, warranty certificates, and orders. Type &quot;DELETE&quot; below to confirm.
            </Text>

            <TextInput
              style={styles.modalInput}
              value={deleteConfirmText}
              onChangeText={setDeleteConfirmText}
              placeholder="Type DELETE"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsDeleteModalOpen(false)}
              >
                <Text style={styles.modalCancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSaveBtn, { backgroundColor: colors.danger }]}
                onPress={handleConfirmDelete}
                disabled={deleteAccount.isPending}
              >
                {deleteAccount.isPending ? (
                  <ActivityIndicator size="small" color={colors.paperWhite} />
                ) : (
                  <Text style={styles.modalSaveBtnText}>PERMANENTLY DELETE</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <CorporateQuoteModal
        visible={corporateModalVisible}
        onClose={() => setCorporateModalVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.pageBg,
  },
  devBanner: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.xs,
    padding: 6,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  devBannerText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.textMuted,
    textAlign: 'center',
  },
  guestBanner: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
    gap: 10,
  },
  guestBannerLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  guestBannerTitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  guestBannerSubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  guestBannerButton: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    paddingVertical: 8,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  guestBannerButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  verificationBanner: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    padding: 14,
    gap: 6,
  },
  verificationTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.6,
  },
  verificationSubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  verificationMessage: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.verifiedDefault,
  },
  verificationActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  verificationButton: {
    backgroundColor: colors.accentDefault,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.xs,
    minHeight: 44,
    justifyContent: 'center',
  },
  verificationButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.paperWhite,
  },
  verificationRefreshButton: {
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.xs,
    minHeight: 44,
    justifyContent: 'center',
  },
  verificationRefreshText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  profileCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 3,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  profileInfo: {
    flex: 1,
    gap: 3,
  },
  profileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  profileName: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 16,
    fontWeight: '800',
  },
  profileEmail: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    marginTop: 2,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 2,
  },
  premiumBadgeStar: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  premiumBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  profileSeeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  profileSeeAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  profileSeeAllChevron: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
  },
  menuCardsList: {
    gap: 10,
    marginTop: 4,
  },
  tactileMenuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 58,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    elevation: 2,
  },
  chevronCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuSection: {
    gap: 6,
  },
  sectionTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
    paddingHorizontal: 4,
  },
  themeCard: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: 14,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  themeInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  themeTitle: {
    fontFamily: typography.fontFamilies.sansBold,
    fontSize: 14,
    fontWeight: '700',
  },
  themeSubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    marginTop: 2,
  },
  segmentedContainer: {
    flexDirection: 'row',
    borderRadius: radii.full,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  segmentButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: radii.full,
  },
  segmentButtonActive: {
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 2,
  },
  segmentLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
  },
  menuCard: {
    borderRadius: radii.md,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    minHeight: 50,
    gap: 12,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
  },
  menuIconBox: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    marginRight: 2,
  },
  menuLabel: {
    flex: 1,
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radii.sm,
    paddingVertical: 12,
    minHeight: 48,
    marginTop: 4,
  },
  logoutText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.danger,
    letterSpacing: 0.5,
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accentDefault,
    borderRadius: radii.sm,
    paddingVertical: 12,
    minHeight: 48,
    marginTop: 4,
  },
  loginText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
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
    maxWidth: 400,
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
    lineHeight: 16,
  },
  inputLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.5,
    marginTop: 4,
  },
  modalInput: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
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
  modalCancelBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  modalSaveBtn: {
    backgroundColor: colors.accentDefault,
    borderRadius: radii.xs,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSaveBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
  },
});
