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
import {
  X,
  ShieldCheck,
  EnvelopeSimple,
  LockSimple,
  Eye,
  EyeSlash,
  WarningCircle,
  ArrowRight,
  User,
  Sparkle,
} from 'phosphor-react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const navigation = useNavigation<AuthNavigationProp>();
  const { login: authLogin, guestLogin: authGuestLogin, sendVerificationEmail } = useAuth();
  const [isPending, setIsPending] = useState(false);
  const [isGuestPending, setIsGuestPending] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const isBusy = isPending || isGuestPending;

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setAuthError('');
    setIsPending(true);
    try {
      await authLogin(data.email, data.password);
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
      const currentUser = (await import('../../firebase/firebase')).getFirebaseAuth().currentUser;
      if (currentUser && !currentUser.emailVerified) {
        Alert.alert(
          'Verify your email',
          'Your account email (' + (currentUser.email || data.email) + ') is not verified yet.',
          [
            { text: 'Later', style: 'cancel' },
            {
              text: 'Resend email',
              onPress: () => {
                void sendVerificationEmail().then(
                  () => Alert.alert('Sent', 'Verification link sent to ' + (currentUser.email || data.email)),
                  (err: any) => Alert.alert('Error', err?.message || 'Could not resend email'),
                );
              },
            },
          ],
        );
      }
    } catch (err: any) {
      const code = err?.code || '';
      let msg = 'Failed to sign in. Please check your credentials.';
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        msg = 'Incorrect email or password. Please try again or reset your password.';
      } else if (code === 'auth/too-many-requests') {
        msg = 'Too many failed attempts. Please try again later or reset your password.';
      } else if (err?.message) {
        msg = err.message;
      }
      setAuthError(msg);
    } finally {
      setIsPending(false);
    }
  };

  const goToRegister = () => navigation.navigate('Register');
  const goToForgotPassword = () => navigation.navigate('ForgotPassword');

  const continueAsGuest = async () => {
    setAuthError('');
    setIsGuestPending(true);
    try {
      await authGuestLogin();
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    } catch (err) {
      Alert.alert('Guest Login Failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setIsGuestPending(false);
    }
  };

  const fillDemo = () => {
    setValue('email', 'customer@laptopmitra.com', { shouldValidate: true });
    setValue('password', 'Mitra@2026!', { shouldValidate: true });
  };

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
        {navigation.canGoBack() && (
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel="Close and return to browsing"
          >
            <X size={20} color={colors.textPrimary} weight="bold" />
          </TouchableOpacity>
        )}

        {/* Brand & Security Header with Logo */}
        <View style={styles.header}>
          <Image
            source={require('../../../../assets/favicon.png')}
            style={styles.authLogoIcon}
            contentFit="contain"
          />
          <View style={styles.badgePill}>
            <ShieldCheck size={13} color={colors.accentDefault} weight="regular" />
            <Text style={styles.badgePillText}>BENCH ACCESS • ENCRYPTED SESSION</Text>
          </View>
          <Text style={styles.brandTitle}>LaptopMitra</Text>
          <Text style={styles.subtitle}>Enter your credentials to access your verified orders.</Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <View style={styles.formContainer}>
            {/* Email Field */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>EMAIL ADDRESS</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={[styles.inputWrapper, errors.email && styles.inputWrapperError]}>
                    <EnvelopeSimple size={18} color={colors.textMuted} weight="light" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="name@company.com"
                      placeholderTextColor={colors.textMuted}
                      autoCapitalize="none"
                      autoComplete="email"
                      keyboardType="email-address"
                      returnKeyType="next"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isBusy}
                    />
                  </View>
                )}
              />
              {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}
            </View>

            {/* Password Field */}
            <View style={styles.inputGroup}>
              <View style={styles.inputRow}>
                <Text style={styles.label}>PASSWORD</Text>
                <TouchableOpacity onPress={goToForgotPassword} style={styles.forgotLink} disabled={isBusy}>
                  <Text style={styles.forgotText}>Forgot password?</Text>
                </TouchableOpacity>
              </View>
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
                      autoComplete="password"
                      returnKeyType="go"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isBusy}
                      onSubmitEditing={() => void handleSubmit(onSubmit)()}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeButton}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      disabled={isBusy}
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

            {/* API Error Box */}
            {authError ? (
              <View style={styles.apiError}>
                <WarningCircle size={18} color={colors.danger} weight="fill" />
                <Text style={styles.apiErrorText}>{authError}</Text>
              </View>
            ) : null}

            {/* Primary Login Button (44pt+ touch target) */}
            <TouchableOpacity
              style={[styles.primaryButton, isBusy && styles.buttonDisabled]}
              onPress={() => void handleSubmit(onSubmit)()}
              disabled={isBusy}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Sign in to your account"
            >
              {isPending ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <View style={styles.btnContentRow}>
                  <Text style={styles.primaryButtonText}>SIGN IN TO BENCH</Text>
                  <ArrowRight size={14} color="#FFFFFF" weight="bold" />
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Guest Browsing Button */}
            <TouchableOpacity
              style={styles.guestButton}
              onPress={continueAsGuest}
              disabled={isBusy}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Continue as guest"
            >
              <View style={styles.guestButtonContent}>
                <User size={16} color={colors.textPrimary} weight="light" />
                <Text style={styles.guestButtonText}>Continue as Guest</Text>
              </View>
            </TouchableOpacity>

            {/* Dev Demo Fill */}
            {__DEV__ && (
              <TouchableOpacity
                style={styles.demoButton}
                onPress={fillDemo}
                activeOpacity={0.8}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Sparkle size={13} color={colors.accentDefault} weight="regular" />
                <Text style={styles.demoButtonText}>Auto-fill Customer Demo Account</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Footer Navigation Link */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>New to LaptopMitra?</Text>
          <TouchableOpacity onPress={goToRegister} disabled={isBusy} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.linkText}>Create Account →</Text>
          </TouchableOpacity>
        </View>

        {/* Security & Warranty Assurance */}
        <View style={styles.trustBadges}>
          <View style={styles.trustBadgeItem}>
            <ShieldCheck size={13} color={colors.verifiedDefault} weight="regular" />
            <Text style={styles.trustBadgeText}>50-Point Inspection</Text>
          </View>
          <Text style={styles.trustBadgeDot}>•</Text>
          <View style={styles.trustBadgeItem}>
            <Text style={styles.trustBadgeText}>6-Month Warranty</Text>
          </View>
          <Text style={styles.trustBadgeDot}>•</Text>
          <View style={styles.trustBadgeItem}>
            <Text style={styles.trustBadgeText}>7-Day Replacement</Text>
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
  dismissButton: {
    alignSelf: 'flex-end',
    width: 36,
    height: 36,
    borderRadius: radius.xs,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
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
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.accentDefault,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs,
    marginBottom: spacing.xs + 2,
  },
  badgePillText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 8,
    fontWeight: '700',
    color: colors.accentDefault,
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
    gap: 14,
  },
  inputGroup: {
    gap: 4,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    height: 44, // 44pt touch target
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
  eyeButton: {
    padding: 6,
  },
  errorText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.danger,
    marginTop: 2,
  },
  forgotLink: {
    paddingVertical: 2,
  },
  forgotText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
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
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderHairline,
  },
  dividerText: {
    fontFamily: typography.fontFamilies.mono,
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  guestButton: {
    height: 44, // 44pt
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.xs,
    backgroundColor: colors.cardBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  guestButtonText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 36,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    borderRadius: radius.xs,
  },
  demoButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDefault,
    letterSpacing: 0.3,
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
