import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Image } from 'expo-image';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../providers/AuthProvider';
import { useNavigation } from '@react-navigation/native';
import { AuthNavigationProp } from '../../navigation/types';
import CountryPicker, { Country, COUNTRIES } from '../../components/CountryPicker';
import {
  Gift,
  User,
  EnvelopeSimple,
  LockSimple,
  Eye,
  EyeSlash,
  Tag,
  WarningCircle,
  ArrowRight,
  ShieldCheck,
} from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name too long'),
    email: z.string().min(1, 'Email is required').email('Invalid email format'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password too long')
      .regex(/[a-z]/, 'Password must contain a lowercase letter')
      .regex(/[A-Z]/, 'Password must contain an uppercase letter')
      .regex(/[0-9]/, 'Password must contain a number')
      .regex(/[@$!%*?&]/, 'Password must contain a special character (@$!%*?&)'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    phone: z
      .string()
      .optional()
      .refine(
        (val) => !val || /^\d{7,15}$/.test(val),
        'Phone must be 7-15 digits (country code is selected separately)',
      ),
    referralCode: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const navigation = useNavigation<AuthNavigationProp>();
  const { register: authRegister, sendVerificationEmail } = useAuth();
  const [isPending, setIsPending] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<Country>(COUNTRIES[0]!); // Default: India

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      referralCode: '',
    },
  });

  const referralCodeValue = watch('referralCode');
  const hasReferralCode = Boolean(referralCodeValue && referralCodeValue.trim().length >= 4);

  const onSubmit = async (data: RegisterFormData) => {
    setAuthError('');
    setIsPending(true);
    try {
      const fullPhone = data.phone?.trim()
        ? `${selectedCountry.dialCode}${data.phone.trim()}`
        : undefined;

      await authRegister({
        email: data.email,
        password: data.password,
        name: data.name,
        phone: fullPhone,
        referralCode: data.referralCode?.trim() || undefined,
      });

      try {
        await sendVerificationEmail();
        Alert.alert(
          'Account Created & Verification Sent',
          `Welcome to LaptopMitra, ${data.name}! We have sent a verification email to ${data.email}. Please verify your email to unlock all features.`,
          [
            {
              text: 'OK',
              onPress: () => {
                if (navigation.canGoBack()) navigation.goBack();
              },
            },
          ],
        );
      } catch {
        Alert.alert(
          'Account Created',
          `Welcome to LaptopMitra, ${data.name}! Your account is ready.`,
          [
            {
              text: 'Start Browsing',
              onPress: () => {
                if (navigation.canGoBack()) navigation.goBack();
              },
            },
          ],
        );
      }
    } catch (err: any) {
      const code = err?.code || '';
      let msg = 'Failed to create account. Please try again.';
      if (code === 'auth/email-already-in-use') {
        msg = 'An account with this email address already exists. Please sign in instead.';
      } else if (code === 'auth/weak-password') {
        msg = 'Password does not meet minimum strength requirements.';
      } else if (err?.message) {
        msg = err.message;
      }
      setAuthError(msg);
    } finally {
      setIsPending(false);
    }
  };

  const goToLogin = () => navigation.navigate('Login');

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand Header with Logo */}
        <View style={styles.header}>
          <Image
            source={require('../../../../assets/favicon.png')}
            style={styles.authLogoIcon}
            contentFit="contain"
          />
          <View style={styles.badgePill}>
            <Gift size={13} color={colors.verifiedDefault} weight="regular" />
            <Text style={styles.badgePillText}>₹500 OFF FIRST VERIFIED ORDER</Text>
          </View>
          <Text style={styles.brandTitle}>LaptopMitra</Text>
          <Text style={styles.subtitle}>Create your bench account to track warranties and orders.</Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <View style={styles.formContainer}>
            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>FULL NAME *</Text>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={[styles.inputWrapper, errors.name && styles.inputWrapperError]}>
                    <User size={18} color={colors.textMuted} weight="light" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. Priya Patel"
                      placeholderTextColor={colors.textMuted}
                      autoCapitalize="words"
                      autoComplete="name"
                      returnKeyType="next"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isPending}
                    />
                  </View>
                )}
              />
              {errors.name && <Text style={styles.errorText}>{errors.name.message}</Text>}
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>EMAIL ADDRESS *</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={[styles.inputWrapper, errors.email && styles.inputWrapperError]}>
                    <EnvelopeSimple size={18} color={colors.textMuted} weight="light" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="you@company.com"
                      placeholderTextColor={colors.textMuted}
                      autoCapitalize="none"
                      autoComplete="email"
                      keyboardType="email-address"
                      returnKeyType="next"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isPending}
                    />
                  </View>
                )}
              />
              {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}
            </View>

            {/* Phone Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>MOBILE PHONE (OPTIONAL)</Text>
              <View style={[styles.phoneRow, errors.phone && styles.inputWrapperError]}>
                <CountryPicker selectedCountry={selectedCountry} onSelect={setSelectedCountry} />
                <Controller
                  control={control}
                  name="phone"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={styles.phoneInput}
                      placeholder="98765 43210"
                      placeholderTextColor={colors.textMuted}
                      autoCapitalize="none"
                      autoComplete="tel"
                      keyboardType="phone-pad"
                      returnKeyType="next"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value ?? ''}
                      maxLength={15}
                      editable={!isPending}
                    />
                  )}
                />
              </View>
              {errors.phone && <Text style={styles.errorText}>{errors.phone.message}</Text>}
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>PASSWORD *</Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={[styles.inputWrapper, errors.password && styles.inputWrapperError]}>
                    <LockSimple size={18} color={colors.textMuted} weight="light" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textMuted}
                      secureTextEntry={!showPassword}
                      autoComplete="new-password"
                      returnKeyType="next"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isPending}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeButton}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      {showPassword ? (
                        <EyeSlash size={18} color={colors.textMuted} weight="light" />
                      ) : (
                        <Eye size={18} color={colors.textMuted} weight="light" />
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.password && <Text style={styles.errorText}>{errors.password.message}</Text>}
            </View>

            {/* Confirm Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>CONFIRM PASSWORD *</Text>
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={[styles.inputWrapper, errors.confirmPassword && styles.inputWrapperError]}>
                    <LockSimple size={18} color={colors.textMuted} weight="light" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="••••••••"
                      placeholderTextColor={colors.textMuted}
                      secureTextEntry={!showConfirmPassword}
                      autoComplete="new-password"
                      returnKeyType="next"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isPending}
                    />
                    <TouchableOpacity
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={styles.eyeButton}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      {showConfirmPassword ? (
                        <EyeSlash size={18} color={colors.textMuted} weight="light" />
                      ) : (
                        <Eye size={18} color={colors.textMuted} weight="light" />
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.confirmPassword && (
                <Text style={styles.errorText}>{errors.confirmPassword.message}</Text>
              )}
            </View>

            {/* Password Hint */}
            <View style={styles.passwordHint}>
              <Text style={styles.hintTitle}>SECURITY CRITERIA:</Text>
              <Text style={styles.hintItem}>• Minimum 8 characters with at least 1 number</Text>
              <Text style={styles.hintItem}>• At least 1 uppercase letter & 1 symbol (@$!%*?&)</Text>
            </View>

            {/* Referral Code (Optional) */}
            <View style={styles.inputGroup}>
              <View style={styles.referralHeaderRow}>
                <Text style={styles.label}>MITRA REFERRAL CODE (OPTIONAL)</Text>
                {hasReferralCode && (
                  <View style={styles.appliedBadge}>
                    <Text style={styles.appliedBadgeText}>₹500 APPLIED</Text>
                  </View>
                )}
              </View>
              <Controller
                control={control}
                name="referralCode"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={styles.inputWrapper}>
                    <Tag size={18} color={colors.textMuted} weight="light" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, styles.monoInput]}
                      placeholder="e.g. MITRA4521"
                      placeholderTextColor={colors.textMuted}
                      autoCapitalize="characters"
                      returnKeyType="done"
                      onBlur={onBlur}
                      onChangeText={(val) => onChange(val.toUpperCase())}
                      value={value ?? ''}
                      editable={!isPending}
                      onSubmitEditing={() => void handleSubmit(onSubmit)()}
                    />
                  </View>
                )}
              />
              <Text style={styles.helperText}>
                Entering a referral code grants an instant ₹500 discount on your first certified laptop.
              </Text>
            </View>

            {/* API Error Box */}
            {authError ? (
              <View style={styles.apiError}>
                <WarningCircle size={18} color={colors.danger} weight="fill" />
                <Text style={styles.apiErrorText}>{authError}</Text>
              </View>
            ) : null}

            {/* Submit Button (44pt+ touch target) */}
            <TouchableOpacity
              style={[styles.primaryButton, isPending && styles.buttonDisabled]}
              onPress={() => void handleSubmit(onSubmit)()}
              disabled={isPending}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Create LaptopMitra account"
            >
              {isPending ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <View style={styles.btnContentRow}>
                  <Text style={styles.primaryButtonText}>CREATE BENCH ACCOUNT</Text>
                  <ArrowRight size={14} color="#FFFFFF" weight="bold" />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer Link */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={goToLogin} disabled={isPending} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.linkText}>Sign in here →</Text>
          </TouchableOpacity>
        </View>

        {/* Trust Badges */}
        <View style={styles.trustBadges}>
          <View style={styles.trustBadgeItem}>
            <ShieldCheck size={13} color={colors.verifiedDefault} weight="regular" />
            <Text style={styles.trustBadgeText}>50-Point Quality Inspection</Text>
          </View>
          <Text style={styles.trustBadgeDot}>•</Text>
          <View style={styles.trustBadgeItem}>
            <Text style={styles.trustBadgeText}>6-Month Warranty</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: 36,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  authLogoIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    marginBottom: 10,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.verifiedSubtle,
    borderWidth: 1,
    borderColor: colors.verifiedDefault,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs,
    marginBottom: spacing.xs + 2,
  },
  badgePillText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.verifiedDefault,
    letterSpacing: 0.5,
  },
  brandTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.sm, // 4px
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.lg,
  },
  formContainer: {
    gap: 12,
  },
  inputGroup: {
    gap: 4,
  },
  label: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44, // 44pt
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.xs,
    backgroundColor: colors.bgCanvas,
    paddingHorizontal: 12,
  },
  inputWrapperError: {
    borderColor: colors.danger,
    backgroundColor: '#FEF2F2',
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.textPrimary,
  },
  monoInput: {
    fontFamily: typography.fontFamilies.mono,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  eyeButton: {
    padding: 6,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44, // 44pt
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.xs,
    backgroundColor: colors.bgCanvas,
    overflow: 'hidden',
  },
  phoneInput: {
    flex: 1,
    height: '100%',
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.textPrimary,
    paddingHorizontal: 12,
  },
  errorText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.danger,
    marginTop: 2,
  },
  helperText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    color: colors.textMuted,
    marginTop: 1,
  },
  passwordHint: {
    backgroundColor: colors.bgCanvas,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 8,
    marginTop: 2,
    gap: 2,
  },
  hintTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.4,
  },
  hintItem: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 9,
    color: colors.textMuted,
  },
  referralHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appliedBadge: {
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: radius.xs,
  },
  appliedBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  apiError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: radius.xs,
    padding: 10,
  },
  apiErrorText: {
    flex: 1,
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.dangerText,
    fontWeight: '600',
  },
  primaryButton: {
    height: 44, // 44pt
    borderRadius: radius.xs,
    backgroundColor: colors.accentDefault,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  btnContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
    gap: 6,
  },
  footerText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  linkText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  trustBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.lg,
  },
  trustBadgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trustBadgeText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.textMuted,
    fontWeight: '600',
  },
  trustBadgeDot: {
    color: colors.textMuted,
    fontSize: 9,
  },
});
