import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { getFirebaseAuth } from '../../firebase/firebase';
import { apiClient } from '../../api/client';
import { useNavigation } from '@react-navigation/native';
import { AuthNavigationProp } from '../../navigation/types';
import { colors, radii, typography } from '../../theme/tokens';
import { ArrowLeft, EnvelopeSimple, Key, ShieldCheck } from 'phosphor-react-native';

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordScreen() {
  const navigation = useNavigation<AuthNavigationProp>();
  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSendEmailLink = async (data: ForgotPasswordFormData) => {
    setIsPending(true);
    const cleanEmail = data.email.trim();
    try {
      try {
        await apiClient.forgotPassword(cleanEmail);
      } catch {
        // Fallback to Firebase Client SDK if API is unavailable
        await sendPasswordResetEmail(getFirebaseAuth(), cleanEmail);
      }
      setIsSuccess(true);
      Alert.alert(
        'Reset Email Sent',
        "If an account with that email exists, you'll receive a password reset link shortly.",
        [{ text: 'Back to Login', onPress: () => navigation.navigate('Login') }],
        { cancelable: false },
      );
    } catch (error: any) {
      if (error?.code === 'auth/user-not-found' || error?.code === 'auth/invalid-email') {
        setIsSuccess(true);
        Alert.alert('Reset Email Sent', "If an account with that email exists, you'll receive a password reset link shortly.");
      } else {
        Alert.alert('Error', 'Failed to send reset email. Please try again.');
      }
    } finally {
      setIsPending(false);
    }
  };

  const onSendOtpCode = async (data: ForgotPasswordFormData) => {
    setIsPending(true);
    const cleanEmail = data.email.trim();
    try {
      await apiClient.requestPasswordResetOtp(cleanEmail);
      navigation.navigate('OTPVerification', { email: cleanEmail, mode: 'reset' });
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to send verification code.');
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
        <TouchableOpacity
          style={styles.backButton}
          onPress={goToLogin}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Back to login"
        >
          <ArrowLeft size={20} color={colors.textPrimary} weight="bold" />
          <Text style={styles.backButtonText}>BACK TO LOGIN</Text>
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badgePill}>
            <ShieldCheck size={13} color={colors.accentDefault} weight="regular" />
            <Text style={styles.badgePillText}>SECURITY PROTOCOL // RECOVERY</Text>
          </View>
          <Text style={styles.brandTitle}>Reset Password</Text>
          <Text style={styles.subtitle}>
            Enter your registered email to receive an instant verification code or reset link.
          </Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>REGISTERED EMAIL ADDRESS</Text>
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
                    returnKeyType="go"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                </View>
              )}
            />
            {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}
          </View>

          {/* Primary Option: 6-Digit OTP */}
          <TouchableOpacity
            style={[styles.primaryButton, isPending && styles.buttonDisabled]}
            onPress={() => void handleSubmit(onSendOtpCode)()}
            disabled={isPending}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            {isPending ? (
              <ActivityIndicator color={colors.paperWhite} size="small" />
            ) : (
              <View style={styles.buttonInner}>
                <Key size={18} color={colors.paperWhite} weight="bold" />
                <Text style={styles.primaryButtonText}>Send 6-Digit Reset Code</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Secondary Option: Email Link */}
          <TouchableOpacity
            style={[styles.secondaryButton, isPending && styles.buttonDisabled]}
            onPress={() => void handleSubmit(onSendEmailLink)()}
            disabled={isPending}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <View style={styles.buttonInner}>
              <EnvelopeSimple size={18} color={colors.textPrimary} weight="bold" />
              <Text style={styles.secondaryButtonText}>Send Email Reset Link</Text>
            </View>
          </TouchableOpacity>

          {isSuccess && (
            <View style={styles.successBanner}>
              <Text style={styles.successText}>Check your inbox for the password reset instructions.</Text>
            </View>
          )}

          {/* Bench Security Info */}
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>BENCH SECURITY GUARANTEE</Text>
            <Text style={styles.infoBody}>
              Reset links and OTP codes expire after 10 minutes. For security, active sessions on untrusted devices are invalidated upon password changes.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
    minHeight: 44,
    alignSelf: 'flex-start',
  },
  backButtonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textPrimary,
    letterSpacing: 0.8,
  },
  header: {
    marginBottom: 24,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.cardBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    marginBottom: 12,
  },
  badgePillText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.6,
  },
  brandTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 20,
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 0.6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    backgroundColor: colors.pageBg,
  },
  inputWrapperError: {
    borderColor: colors.accentDefault,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontFamily: typography.fontFamilies.sans,
    fontSize: 15,
    color: colors.textPrimary,
    paddingVertical: 10,
  },
  errorText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    color: colors.accentDefault,
  },
  primaryButton: {
    minHeight: 50,
    borderRadius: radii.sm,
    backgroundColor: colors.accentDefault,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  secondaryButton: {
    minHeight: 48,
    borderRadius: radii.sm,
    backgroundColor: colors.pageBg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryButtonText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.3,
  },
  secondaryButtonText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  successBanner: {
    backgroundColor: colors.paperCanvas,
    borderRadius: radii.sm,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.verifiedDefault,
  },
  successText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 13,
    color: colors.verifiedDefault,
    textAlign: 'center',
  },
  infoBox: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 12,
    gap: 4,
    marginTop: 4,
  },
  infoTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
  },
  infoBody: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
  },
});
