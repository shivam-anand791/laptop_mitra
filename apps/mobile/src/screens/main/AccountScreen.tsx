import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Modal, TextInput, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useProfile, useSignoutEverywhere, useDeleteAccount } from '../../hooks/useApi';
import { useAuth } from '../../providers/AuthProvider';
import { MainStackNavigationProp } from '../../navigation/types';
import { API_BASE_URL, SUPPORT_PHONE, SUPPORT_PHONE_DISPLAY, WHATSAPP_NUMBER } from '../../config';
import CorporateQuoteModal from '../../components/CorporateQuoteModal';

export default function AccountScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();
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

  // Delete confirmation modal (cross-platform alternative to Alert.prompt)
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
    Alert.alert('Logout', 'Are you sure you want to log out of this device?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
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
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const menuSections = [
    {
      title: 'Orders & Deliveries',
      items: [
        { icon: 'receipt-outline' as const, label: 'My Orders', route: 'OrderHistory' as const },
        { icon: 'repeat-outline' as const, label: 'My Returns & Refunds', route: 'ReturnsList' as const },
        { icon: 'laptop-outline' as const, label: 'My Laptops & Service', route: 'MyLaptops' as const },
        { icon: 'construct-outline' as const, label: 'Service Bookings', route: 'ServiceJobsList' as const },
        { icon: 'location-outline' as const, label: 'Saved Addresses', route: 'AddressBook' as const },
      ],
    },
    {
      title: 'Payments & Rewards',
      items: [
        { icon: 'card-outline' as const, label: 'Payment History', route: 'PaymentHistory' as const },
        { icon: 'pricetag-outline' as const, label: 'My Coupons & Offers', route: 'MyCoupons' as const },
        { icon: 'wallet-outline' as const, label: 'Mitra Affiliate Program', route: 'MitraDashboard' as const },
      ],
    },
    {
      title: 'Account Settings',
      items: [
        { icon: 'person-circle-outline' as const, label: 'Personal Information', route: 'Profile' as const },
        { icon: 'notifications-outline' as const, label: 'Notification Settings', route: 'NotificationPreferences' as const },
        { icon: 'lock-closed-outline' as const, label: 'Change Password', route: 'ChangePassword' as const },
      ],
    },
    {
      title: 'Help & Customer Care',
      items: [
        { icon: 'help-buoy-outline' as const, label: 'Help Center & Knowledge Base', route: 'HelpHome' as const },
        { icon: 'chatbubbles-outline' as const, label: 'My Support Tickets', route: 'TicketList' as const },
        { icon: 'sparkles-outline' as const, label: 'Guided Support', route: 'GuidedSupportFlow' as const },
        {
          icon: 'business-outline' as const,
          label: 'Corporate Leasing & Fleet Quote',
          onPress: () => {
            setCorporateModalVisible(true);
          },
        },
        {
          icon: 'call-outline' as const,
          label: `Call Specialist (${SUPPORT_PHONE_DISPLAY})`,
          onPress: () => {
            Linking.openURL(`tel:${SUPPORT_PHONE}`);
          },
        },
        {
          icon: 'logo-whatsapp' as const,
          label: 'Chat on WhatsApp',
          onPress: () => {
            Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20LaptopMitra,%20I%20need%20assistance.`);
          },
        },
      ],
    },
    {
      title: 'Policies & Information',
      items: [
        { icon: 'shield-checkmark-outline' as const, label: '36-Month Buyback Guarantee', route: 'BuybackGuarantee' as const },
        { icon: 'document-text-outline' as const, label: 'Terms & Conditions', route: 'Terms' as const },
        { icon: 'lock-closed-outline' as const, label: 'Privacy Policy', route: 'Privacy' as const },
        { icon: 'information-circle-outline' as const, label: 'About LaptopMitra', route: 'About' as const },
      ],
    },
    ...(__DEV__
      ? [
          {
            title: 'Design System & Dev Tools',
            items: [
              {
                icon: 'color-palette-outline' as const,
                label: 'Certified Bench System Gallery',
                route: 'DesignSystemGallery' as const,
              },
            ],
          },
        ]
      : []),
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Dev API URL Banner (dev builds only) */}
      {__DEV__ && (
        <View style={styles.devBanner}>
          <Ionicons name="server-outline" size={14} color="#64748b" />
          <Text style={styles.devBannerText} numberOfLines={1}>
            API Endpoint: {API_BASE_URL}
          </Text>
        </View>
      )}

      {/* Welcome / Sign In Banner for Unauthenticated Visitors */}
      {!isAuthenticated && !isGuest && (
        <View style={styles.guestBanner}>
          <View style={styles.guestBannerLeft}>
            <Ionicons name="person-circle-outline" size={28} color="#2563eb" />
            <View style={{ flex: 1 }}>
              <Text style={styles.guestBannerTitle}>Welcome to LaptopMitra</Text>
              <Text style={styles.guestBannerSubtitle}>Sign in to view your orders, warranty & rewards</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.guestBannerButton}
            onPress={() => navigation.navigate('Auth' as any)}
            activeOpacity={0.8}
          >
            <Text style={styles.guestBannerButtonText}>Log In / Register</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Guest Banner */}
      {isGuest && (
        <View style={styles.guestBanner}>
          <View style={styles.guestBannerLeft}>
            <Ionicons name="information-circle" size={20} color="#b45309" />
            <View style={{ flex: 1 }}>
              <Text style={styles.guestBannerTitle}>Browsing as Guest</Text>
              <Text style={styles.guestBannerSubtitle}>Save your addresses and orders across all devices.</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.guestBannerButton}
            onPress={() => setIsLinkModalOpen(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.guestBannerButtonText}>Save Account</Text>
          </TouchableOpacity>
        </View>
      )}

      {!!firebaseUser?.email && !firebaseUser.emailVerified && (
        <View style={styles.verificationBanner}>
          <Text style={styles.verificationTitle}>Verify your email</Text>
          <Text style={styles.verificationSubtitle}>
            We will send the verification link to {firebaseUser.email}.
          </Text>
          {verificationMessage ? <Text style={styles.verificationMessage}>{verificationMessage}</Text> : null}
          <View style={styles.verificationActions}>
            <TouchableOpacity
              style={styles.verificationButton}
              onPress={() => void handleVerificationAction('resend')}
              disabled={isVerificationPending}
            >
              {isVerificationPending
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={styles.verificationButtonText}>Resend email</Text>}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.verificationRefreshButton}
              onPress={() => void handleVerificationAction('refresh')}
              disabled={isVerificationPending}
            >
              <Text style={styles.verificationRefreshText}>I verified</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Profile Summary Card */}
      {(isAuthenticated || isGuest) && (
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile?.name?.charAt(0)?.toUpperCase() || 'U'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{profile?.name || (isGuest ? 'Guest Shopper' : 'User')}</Text>
            <Text style={styles.profileEmail}>{profile?.email || (isGuest ? 'Guest session' : '')}</Text>
            {profile?.phone ? <Text style={styles.profilePhone}>{profile.phone}</Text> : null}
            <View style={styles.tierPill}>
              <Text style={styles.tierPillText}>
                {profile?.referralTier ? `${profile.referralTier} Mitra Affiliate` : 'Mitra Affiliate'}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Menu Sections */}
      {menuSections.map((section) => (
        <View key={section.title} style={styles.menuSection}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.menuCard}>
            {section.items.map((item, index) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.menuRow, index < section.items.length - 1 && styles.menuRowBorder]}
                onPress={() => {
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
                activeOpacity={0.6}
              >
                <Ionicons name={item.icon} size={22} color="#64748b" style={styles.menuIcon} />
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* Security & Multi-Device Sessions */}
      {(isAuthenticated || isGuest) && (
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Security & Privacy</Text>
          <View style={styles.menuCard}>
            <TouchableOpacity
              style={[styles.menuRow, styles.menuRowBorder]}
              onPress={handleSignoutEverywhere}
              activeOpacity={0.6}
            >
              <Ionicons name="phone-portrait-outline" size={22} color="#64748b" style={styles.menuIcon} />
              <Text style={styles.menuLabel}>Sign Out Everywhere</Text>
              <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuRow}
              onPress={handleDeleteAccount}
              activeOpacity={0.6}
            >
              <Ionicons name="trash-outline" size={22} color="#ef4444" style={styles.menuIcon} />
              <Text style={[styles.menuLabel, { color: '#ef4444' }]}>Delete Account & Anonymize</Text>
              <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Logout / Login Button */}
      {isAuthenticated || isGuest ? (
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={20} color="#ef4444" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }]}
          onPress={() => navigation.navigate('Auth' as any)}
          activeOpacity={0.7}
        >
          <Ionicons name="log-in-outline" size={20} color="#2563eb" />
          <Text style={[styles.logoutText, { color: '#2563eb' }]}>Log In or Register</Text>
        </TouchableOpacity>
      )}

      {/* Link Guest Modal */}
      <Modal visible={isLinkModalOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Save & Link Your Account</Text>
            <Text style={styles.modalSubtitle}>
              Link your guest session to an email and password to permanently save your orders and addresses.
            </Text>

            <Text style={styles.inputLabel}>Full Name (Optional)</Text>
            <TextInput
              style={styles.modalInput}
              value={linkName}
              onChangeText={setLinkName}
              placeholder="Your full name"
            />

            <Text style={styles.inputLabel}>Email Address *</Text>
            <TextInput
              style={styles.modalInput}
              value={linkEmail}
              onChangeText={setLinkEmail}
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Set Password *</Text>
            <TextInput
              style={styles.modalInput}
              value={linkPassword}
              onChangeText={setLinkPassword}
              placeholder="Create a password (min 6 characters)"
              secureTextEntry
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setIsLinkModalOpen(false)}
                disabled={isLinking}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitButton, isLinking && styles.buttonDisabled]}
                onPress={handleLinkGuestSubmit}
                disabled={isLinking}
              >
                {isLinking ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.modalSubmitButtonText}>Link Account</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <Modal visible={isDeleteModalOpen} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.deleteHeader}>
              <Ionicons name="warning-outline" size={24} color="#ef4444" />
              <Text style={styles.deleteModalTitle}>Delete Account Permanently</Text>
            </View>
            <Text style={styles.modalSubtitle}>
              This action is permanent and irreversible. Your personal data will be erased and your account anonymized.
            </Text>
            <Text style={styles.deletePromptText}>
              To confirm, type <Text style={{ fontWeight: '800', color: '#ef4444' }}>DELETE</Text> in the box below:
            </Text>

            <TextInput
              style={[styles.modalInput, styles.deleteInput]}
              value={deleteConfirmText}
              onChangeText={setDeleteConfirmText}
              placeholder="Type DELETE"
              autoCapitalize="characters"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setIsDeleteModalOpen(false)}
                disabled={deleteAccount.isPending}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalDeleteButton,
                  (deleteConfirmText.trim() !== 'DELETE' || deleteAccount.isPending) && styles.buttonDisabled,
                ]}
                onPress={handleConfirmDelete}
                disabled={deleteConfirmText.trim() !== 'DELETE' || deleteAccount.isPending}
              >
                {deleteAccount.isPending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.modalDeleteButtonText}>Delete Permanently</Text>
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
    backgroundColor: '#f5f7fb',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fb',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  devBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  devBannerText: {
    fontSize: 11,
    color: '#475569',
    fontFamily: 'monospace',
  },
  guestBanner: {
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  verificationBanner: {
    backgroundColor: '#fff8e7',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  verificationTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400e',
  },
  verificationSubtitle: {
    fontSize: 12,
    color: '#76501b',
    marginTop: 4,
  },
  verificationMessage: {
    fontSize: 12,
    color: '#334155',
    marginTop: 8,
  },
  verificationActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  verificationButton: {
    minWidth: 110,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#1d6ff2',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  verificationButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  verificationRefreshButton: {
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d97706',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  verificationRefreshText: {
    color: '#92400e',
    fontSize: 12,
    fontWeight: '700',
  },
  guestBannerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  guestBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400e',
  },
  guestBannerSubtitle: {
    fontSize: 12,
    color: '#b45309',
    marginTop: 1,
  },
  guestBannerButton: {
    backgroundColor: '#d97706',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  guestBannerButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#bfdbfe',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2563eb',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  profileEmail: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  tierPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#f1f5f9',
    borderColor: '#e2e8f0',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 6,
  },
  tierPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  profilePhone: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 1,
  },
  menuSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  menuIcon: {
    marginRight: 12,
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#1e293b',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  deleteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  deleteModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ef4444',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 12,
    lineHeight: 18,
  },
  deletePromptText: {
    fontSize: 13,
    color: '#334155',
    marginBottom: 12,
    fontWeight: '500',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 4,
  },
  modalInput: {
    height: 46,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#1e293b',
    backgroundColor: '#f8fafc',
    marginBottom: 12,
  },
  deleteInput: {
    borderColor: '#fca5a5',
    backgroundColor: '#fff',
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalCancelButton: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  modalSubmitButton: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSubmitButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  modalDeleteButton: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalDeleteButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
