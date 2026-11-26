import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Bell,
  EnvelopeSimple,
  ChatText,
  Truck,
  Info,
  LockSimple,
} from 'phosphor-react-native';
import { useNotificationPreferences, useUpdateNotificationPreferences } from '../../hooks/useApi';
import { useAuth } from '../../providers/AuthProvider';
import { NotificationPreferences } from '@laptopmitra/types';
import { MainStackNavigationProp } from '../../navigation/types';
import { colors, radii, typography } from '../../theme/tokens';
import { isExpoGo } from '../../utils/capabilities';

export default function NotificationPreferencesScreen() {
  const navigation = useNavigation<MainStackNavigationProp>();
  const { isAuthenticated, isGuest } = useAuth();
  const { data: serverPrefs, isLoading, refetch } = useNotificationPreferences();
  const updateMutation = useUpdateNotificationPreferences();

  const [preferences, setPreferences] = useState<NotificationPreferences>({
    emailOrderUpdates: true,
    emailPromotions: false,
    smsOrderUpdates: true,
    smsDeliveryTracking: true,
    pushNewArrivals: false,
    pushPriceDrops: true,
  });

  useEffect(() => {
    if (serverPrefs) {
      setPreferences((prev) => ({
        ...prev,
        ...serverPrefs,
      }));
    }
  }, [serverPrefs]);

  const handleToggle = (key: keyof NotificationPreferences) => {
    setPreferences((prev) => {
      const next = {
        ...prev,
        [key]: !prev[key],
      };
      updateMutation.mutate(next, {
        onError: (err: any) => {
          Alert.alert('Update Failed', err?.message || 'Could not update preference. Reverting.');
          refetch();
        },
      });
      return next;
    });
  };

  if (!isAuthenticated || isGuest) {
    return (
      <View style={styles.centered}>
        <View style={styles.emptyIconCircle}>
          <LockSimple size={36} color={colors.accentDefault} weight="regular" />
        </View>
        <Text style={styles.emptyTitle}>Sign In for Dispatch Alerts</Text>
        <Text style={styles.emptySubtitle}>
          Log in with your verified citizen account to manage diagnostic, courier, and price drop notifications.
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

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accentDefault} />
        <Text style={styles.loadingText}>Fetching notification channels...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header Banner */}
      <View style={styles.banner}>
        <Bell size={20} color={colors.accentDefault} weight="bold" />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.bannerTitle}>NOTIFICATION CHANNELS</Text>
          <Text style={styles.bannerSubtitle}>
            Configure automated courier dispatch tracking, inspection reports, and verified price alerts.
          </Text>
        </View>
      </View>

      {isExpoGo && (
        <View style={styles.expoGoBanner}>
          <Info size={16} color={colors.textSecondary} weight="bold" />
          <Text style={styles.expoGoBannerText}>
            Push notification delivery requires a standalone device build.
          </Text>
        </View>
      )}

      {/* Email Notifications */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <EnvelopeSimple size={16} color={colors.textPrimary} weight="bold" />
          <Text style={styles.sectionTitle}>EMAIL NOTIFICATIONS</Text>
        </View>
        <View style={styles.card}>
          <View style={styles.prefRow}>
            <View style={styles.prefInfo}>
              <Text style={styles.prefLabel}>Order & Inspection Certificates</Text>
              <Text style={styles.prefDescription}>
                Receive 50-point diagnostic sheets, purchase receipts, and delivery updates.
              </Text>
            </View>
            <Switch
              value={preferences.emailOrderUpdates}
              onValueChange={() => handleToggle('emailOrderUpdates')}
              trackColor={{ false: colors.pageBg, true: colors.accentDefault }}
              thumbColor={colors.paperWhite}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.prefRow}>
            <View style={styles.prefInfo}>
              <Text style={styles.prefLabel}>Editorial Deals & New Batches</Text>
              <Text style={styles.prefDescription}>
                Periodic digest of newly graded enterprise inventory and affiliate offers.
              </Text>
            </View>
            <Switch
              value={preferences.emailPromotions}
              onValueChange={() => handleToggle('emailPromotions')}
              trackColor={{ false: colors.pageBg, true: colors.accentDefault }}
              thumbColor={colors.paperWhite}
            />
          </View>
        </View>
      </View>

      {/* SMS Logistics */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <ChatText size={16} color={colors.textPrimary} weight="bold" />
          <Text style={styles.sectionTitle}>SMS & COURIER DISPATCH</Text>
        </View>
        <View style={styles.card}>
          <View style={styles.prefRow}>
            <View style={styles.prefInfo}>
              <Text style={styles.prefLabel}>SMS Order Dispatch Alerts</Text>
              <Text style={styles.prefDescription}>
                Instant transactional SMS when your package leaves the bench.
              </Text>
            </View>
            <Switch
              value={preferences.smsOrderUpdates}
              onValueChange={() => handleToggle('smsOrderUpdates')}
              trackColor={{ false: colors.pageBg, true: colors.accentDefault }}
              thumbColor={colors.paperWhite}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.prefRow}>
            <View style={styles.prefInfo}>
              <Text style={styles.prefLabel}>Doorstep Delivery Tracking</Text>
              <Text style={styles.prefDescription}>
                Out-for-delivery notification and courier OTP handoff prompts.
              </Text>
            </View>
            <Switch
              value={preferences.smsDeliveryTracking}
              onValueChange={() => handleToggle('smsDeliveryTracking')}
              trackColor={{ false: colors.pageBg, true: colors.accentDefault }}
              thumbColor={colors.paperWhite}
            />
          </View>
        </View>
      </View>

      {/* Mobile Push */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Truck size={16} color={colors.textPrimary} weight="bold" />
          <Text style={styles.sectionTitle}>DEVICE PUSH ALERTS</Text>
        </View>
        <View style={styles.card}>
          <View style={styles.prefRow}>
            <View style={styles.prefInfo}>
              <Text style={styles.prefLabel}>Price Drop Tracker</Text>
              <Text style={styles.prefDescription}>
                Alerts when wishlisted laptops drop in price or receive new coupon eligibility.
              </Text>
            </View>
            <Switch
              value={preferences.pushPriceDrops}
              onValueChange={() => handleToggle('pushPriceDrops')}
              trackColor={{ false: colors.pageBg, true: colors.accentDefault }}
              thumbColor={colors.paperWhite}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.prefRow}>
            <View style={styles.prefInfo}>
              <Text style={styles.prefLabel}>Rare Enterprise Inventory Arrivals</Text>
              <Text style={styles.prefDescription}>
                Instant notifications for freshly tested ThinkPads, MacBooks, and Dell Latitudes.
              </Text>
            </View>
            <Switch
              value={preferences.pushNewArrivals}
              onValueChange={() => handleToggle('pushNewArrivals')}
              trackColor={{ false: colors.pageBg, true: colors.accentDefault }}
              thumbColor={colors.paperWhite}
            />
          </View>
        </View>
      </View>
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
    padding: 24,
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
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
  },
  bannerTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.8,
  },
  bannerSubtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  expoGoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.cardBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 10,
  },
  expoGoBannerText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
    flex: 1,
  },
  section: {
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 14,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    gap: 12,
  },
  prefInfo: {
    flex: 1,
    gap: 2,
  },
  prefLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  prefDescription: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 15,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderHairline,
    marginVertical: 10,
  },
});
