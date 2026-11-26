import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {
  Buildings,
  CheckCircle,
  X,
  Calculator,
  ShieldCheck,
} from 'phosphor-react-native';
import { useAuth } from '../providers/AuthProvider';
import { colors, radii, typography } from '../theme/tokens';
import { formatIndianRupees } from '../utils/account-helpers';

interface CorporateQuoteModalProps {
  visible: boolean;
  onClose: () => void;
  prefill?: {
    productId?: string;
    laptopModel?: string;
    mode?: 'sell' | 'lease';
    quantity?: number;
  };
}

export default function CorporateQuoteModal({
  visible,
  onClose,
  prefill,
}: CorporateQuoteModalProps) {
  const { getClient } = useAuth();

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [mode, setMode] = useState<'sell' | 'lease'>(prefill?.mode || 'sell');
  const [quantity, setQuantity] = useState<string>(String(prefill?.quantity || 5));
  const [laptopModel, setLaptopModel] = useState(prefill?.laptopModel || '');
  const [expectedTenure, setExpectedTenure] = useState('12 Months');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [submittedInquiryId, setSubmittedInquiryId] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      if (prefill?.mode) setMode(prefill.mode);
      if (prefill?.quantity) setQuantity(String(prefill.quantity));
      if (prefill?.laptopModel) setLaptopModel(prefill.laptopModel);
      setSubmittedInquiryId(null);
    }
  }, [visible, prefill]);

  const qtyNum = parseInt(quantity, 10) || 1;
  const estimatedRatePerUnitMonthly = 2499;
  const estimatedMonthlyTotal = qtyNum * estimatedRatePerUnitMonthly;

  const handleSubmit = async () => {
    if (!companyName.trim()) {
      Alert.alert('Required Field', 'Please enter your organization or company name.');
      return;
    }
    if (!contactPerson.trim()) {
      Alert.alert('Required Field', 'Please enter your contact person name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid work email address.');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Required Field', 'Please enter your phone number.');
      return;
    }
    if (!city.trim()) {
      Alert.alert('Required Field', 'Please enter deployment city.');
      return;
    }
    if (isNaN(qtyNum) || qtyNum < 1) {
      Alert.alert('Invalid Quantity', 'Please specify at least 1 unit.');
      return;
    }

    setLoading(true);

    try {
      const res = await getClient().createCorporateInquiry({
        companyName: companyName.trim(),
        contactPerson: contactPerson.trim(),
        email: email.trim(),
        phone: phone.trim(),
        city: city.trim(),
        mode,
        quantity: qtyNum,
        laptopModel: laptopModel.trim() || undefined,
        productId: prefill?.productId || undefined,
        expectedTenure: mode === 'lease' ? expectedTenure : undefined,
        notes: notes.trim() || undefined,
        source: 'mobile',
      });

      setSubmittedInquiryId(res.id);
    } catch (err: any) {
      Alert.alert('Submission Error', err?.message || 'Failed to submit quote request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmittedInquiryId(null);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleResetAndClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={{ gap: 2 }}>
              <View style={styles.badgePill}>
                <Buildings size={12} color={colors.accentDefault} weight="fill" />
                <Text style={styles.badgePillText}>B2B COMMERCIAL BENCH</Text>
              </View>
              <Text style={styles.sheetTitle}>Bulk Quote & Leasing</Text>
            </View>
            <TouchableOpacity onPress={handleResetAndClose} style={styles.closeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X size={20} color={colors.textPrimary} weight="bold" />
            </TouchableOpacity>
          </View>

          {submittedInquiryId ? (
            <View style={styles.successContainer}>
              <View style={styles.successIconBox}>
                <CheckCircle size={36} color={colors.verifiedDefault} weight="fill" />
              </View>
              <Text style={styles.successTitle}>Inquiry Registered</Text>
              <Text style={styles.successDesc}>
                Thank you, {contactPerson}. Our enterprise hardware specialists will compile the formal itemized quote for{' '}
                <Text style={{ fontWeight: '700', color: colors.textPrimary }}>{companyName}</Text> and dispatch it to your email within 24 hours.
              </Text>

              <View style={styles.refBox}>
                <Text style={styles.refLabel}>INQUIRY TRANSMISSION ID</Text>
                <Text style={styles.refValue}>#{submittedInquiryId}</Text>
              </View>

              <TouchableOpacity
                style={styles.doneBtn}
                onPress={handleResetAndClose}
                activeOpacity={0.85}
              >
                <Text style={styles.doneBtnText}>CLOSE & RETURN TO BROWSING</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView
              style={styles.formScroll}
              contentContainerStyle={styles.formScrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Procurement Model Selector */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>PROCUREMENT MODEL</Text>
                <View style={styles.segmentedRow}>
                  <TouchableOpacity
                    style={[styles.segmentBtn, mode === 'sell' && styles.segmentBtnActive]}
                    onPress={() => setMode('sell')}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.segmentText, mode === 'sell' && styles.segmentTextActive]}>
                      OUTRIGHT PURCHASE
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.segmentBtn, mode === 'lease' && styles.segmentBtnActive]}
                    onPress={() => setMode('lease')}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.segmentText, mode === 'lease' && styles.segmentTextActive]}>
                      MONTHLY FLEET LEASE
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Dynamic Leasing Calculator Card */}
              {mode === 'lease' && (
                <View style={styles.calcCard}>
                  <View style={styles.calcHeader}>
                    <Calculator size={16} color={colors.accentDefault} weight="bold" />
                    <Text style={styles.calcTitle}>LEASING RATE CALCULATOR</Text>
                  </View>
                  <View style={styles.calcRow}>
                    <Text style={styles.calcLabel}>Estimated Rate Per Unit</Text>
                    <Text style={styles.calcValue}>{formatIndianRupees(estimatedRatePerUnitMonthly)} / mo</Text>
                  </View>
                  <View style={styles.calcRow}>
                    <Text style={styles.calcLabel}>Fleet Size ({qtyNum} Units)</Text>
                    <Text style={styles.calcValue}>{formatIndianRupees(estimatedMonthlyTotal)} / mo</Text>
                  </View>
                  <View style={styles.zeroDepositBanner}>
                    <ShieldCheck size={14} color={colors.verifiedDefault} weight="fill" />
                    <Text style={styles.zeroDepositText}>₹0 Security Deposit with corporate GST verification</Text>
                  </View>
                </View>
              )}

              {/* Organization & Contact */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>COMPANY / ORGANIZATION NAME *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Nexa Systems Pvt Ltd"
                  placeholderTextColor={colors.textMuted}
                  value={companyName}
                  onChangeText={setCompanyName}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>CONTACT PERSON *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Vikram Malhotra"
                  placeholderTextColor={colors.textMuted}
                  value={contactPerson}
                  onChangeText={setContactPerson}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>BUSINESS EMAIL *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="vikram@nexasystems.com"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>DIRECT PHONE NUMBER *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+91 98112 34567"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>

              {/* Quantity & City */}
              <View style={styles.rowFields}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.label}>QUANTITY (UNITS) *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="5"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="number-pad"
                    value={quantity}
                    onChangeText={setQuantity}
                  />
                </View>
                <View style={[styles.fieldGroup, { flex: 1.5 }]}>
                  <Text style={styles.label}>DEPLOYMENT CITY *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Bengaluru, NCR"
                    placeholderTextColor={colors.textMuted}
                    value={city}
                    onChangeText={setCity}
                  />
                </View>
              </View>

              {/* Model preferences */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>HARDWARE SPECIFICATIONS / PREFERRED MODEL</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. ThinkPad T14 i5 16GB or MacBook Air M1"
                  placeholderTextColor={colors.textMuted}
                  value={laptopModel}
                  onChangeText={setLaptopModel}
                />
              </View>

              {mode === 'lease' && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>INTENDED TENURE</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. 12 Months"
                    placeholderTextColor={colors.textMuted}
                    value={expectedTenure}
                    onChangeText={setExpectedTenure}
                  />
                </View>
              )}

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>ADDITIONAL REQUIREMENTS / NOTES</Text>
                <TextInput
                  style={[styles.input, { minHeight: 72 }]}
                  placeholder="Custom OS images, bulk deployment schedule, accessories..."
                  placeholderTextColor={colors.textMuted}
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              <TouchableOpacity
                style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                onPress={handleSubmit}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={colors.paperWhite} />
                ) : (
                  <Text style={styles.submitButtonText}>SUBMIT CORPORATE INQUIRY</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: colors.cardBg,
    borderTopLeftRadius: radii.md,
    borderTopRightRadius: radii.md,
    maxHeight: '90%',
    paddingBottom: 24,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.pageBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    alignSelf: 'flex-start',
  },
  badgePillText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.6,
  },
  sheetTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  closeBtn: {
    padding: 4,
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formScroll: {
    paddingHorizontal: 20,
  },
  formScrollContent: {
    paddingVertical: 14,
    gap: 12,
  },
  fieldGroup: {
    gap: 4,
  },
  label: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  segmentedRow: {
    flexDirection: 'row',
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: 3,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: radii.xs,
    minHeight: 44,
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: colors.textPrimary,
  },
  segmentText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  segmentTextActive: {
    color: colors.paperWhite,
  },
  calcCard: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 12,
    gap: 6,
  },
  calcHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  calcTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.6,
  },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  calcLabel: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  calcValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  zeroDepositBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: 6,
    marginTop: 2,
  },
  zeroDepositText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.verifiedDefault,
  },
  input: {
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
  rowFields: {
    flexDirection: 'row',
    gap: 10,
  },
  submitButton: {
    backgroundColor: colors.accentDefault,
    borderRadius: radii.xs,
    paddingVertical: 12,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
    marginTop: 6,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.5,
  },
  successContainer: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  successIconBox: {
    width: 64,
    height: 64,
    borderRadius: radii.xs,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  successDesc: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  refBox: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 12,
    alignItems: 'center',
    width: '100%',
    gap: 2,
  },
  refLabel: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  refValue: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 15,
    fontWeight: '800',
    color: colors.accentDefault,
  },
  doneBtn: {
    backgroundColor: colors.textPrimary,
    borderRadius: radii.xs,
    paddingVertical: 12,
    alignItems: 'center',
    width: '100%',
    minHeight: 48,
    justifyContent: 'center',
  },
  doneBtnText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.5,
  },
});
