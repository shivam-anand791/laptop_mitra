import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { getFirebaseAuth } from '../../firebase/firebase';
import { apiClient } from '../../api/client';
import { AuthStackParamList, AuthNavigationProp } from '../../navigation/types';
import { colors, radii, typography } from '../../theme/tokens';
import { ArrowLeft, CheckCircle, Eye, EyeSlash, LockSimple, ShieldCheck } from 'phosphor-react-native';

const resetPasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number')
    .regex(/[@$!%*?&]/, 'Password must contain a special character (@$!%*?&)'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
type ResetPasswordRouteProp = RouteProp<AuthStackParamList, 'ResetPassword'>;

export default function ResetPasswordScreen() {
  const route = useRoute<ResetPasswordRouteProp>();
  const navigation = useNavigation<AuthNavigationProp>();
  const { token } = route.params;
  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPasswordValue = watch('newPassword') || '';

  const requirements = [
    { label: '8+ CHARACTERS', met: newPasswordValue.length >= 8 },
    { label: 'UPPER & LOWER CASE', met: /[a-z]/.test(newPasswordValue) && /[A-Z]/.test(newPasswordValue) },
    { label: 'NUMBER & SPECIAL CHAR (@$!%*?&)', met: /[0-9]/.test(newPasswordValue) && /[@$!%*?&]/.test(newPasswordValue) },
  ];

  const onSubmit = async (data: ResetPasswordFormData) => {
    setIsPending(true);
    try {
      if (route.params.email && token.length === 64) {
        // OTP single-use grant token reset
        await apiClient.resetPasswordWithGrant(route.params.email, token, data.newPassword);
      } else {
        // Firebase action code link reset
        let email: string | undefined;
        try {
          email = await verifyPasswordResetCode(getFirebaseAuth(), token);
        } catch {
          // Proceed with reset even if pre-lookup fails
        }

        await confirmPasswordReset(getFirebaseAuth(), token, data.newPassword);

        if (email) {
          apiClient.confirmPasswordReset(email).catch(() => undefined);
        }
      }

      setIsSuccess(true);
      Alert.alert(
        'Password Reset Successful',
        'Your password has been updated. All other active sessions have been signed out. You can now login with your new password.',
        [{ text: 'Go to Login', onPress: () => navigation.navigate('Login') }],
        { cancelable: false },
      );
    } catch {
      Alert.alert('Error', 'Failed to reset password. The link or grant session may have expired.');
    } finally {
      setIsPending(false);
    }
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
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate('Login')}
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
            <Text style={styles.badgePillText}>CREDENTIAL UPDATE // BENCH VAULT</Text>
          </View>
          <Text style={styles.brandTitle}>Set New Password</Text>
          <Text style={styles.subtitle}>
            Enter your new credentials below to restore authorized access to your account.
          </Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          {/* New Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>NEW PASSWORD</Text>
            <Controller
              control={control}
              name="newPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={[styles.inputWrapper, errors.newPassword && styles.inputWrapperError]}>
                  <LockSimple size={18} color={colors.textMuted} weight="light" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••••••"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={!showPassword}
                    autoComplete="new-password"
                    returnKeyType="next"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.eyeButton}
                  >
                    {showPassword ? (
                      <EyeSlash size={18} color={colors.textMuted} weight="regular" />
                    ) : (
                      <Eye size={18} color={colors.textMuted} weight="regular" />
                    )}
                  </TouchableOpacity>
                </View>
              )}
            />
            {errors.newPassword && <Text style={styles.errorText}>{errors.newPassword.message}</Text>}
          </View>

          {/* Confirm Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>CONFIRM NEW PASSWORD</Text>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={[styles.inputWrapper, errors.confirmPassword && styles.inputWrapperError]}>
                  <LockSimple size={18} color={colors.textMuted} weight="light" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••••••"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={!showConfirmPassword}
                    autoComplete="new-password"
                    returnKeyType="go"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.eyeButton}
                  >
                    {showConfirmPassword ? (
                      <EyeSlash size={18} color={colors.textMuted} weight="regular" />
                    ) : (
                      <Eye size={18} color={colors.textMuted} weight="regular" />
                    )}
                  </TouchableOpacity>
                </View>
              )}
            />
            {errors.confirmPassword && (
              <Text style={styles.errorText}>{errors.confirmPassword.message}</Text>
            )}
          </View>

          {/* Password Bench Checklist */}
          <View style={styles.checklistCard}>
            <Text style={styles.checklistTitle}>BENCH PASSWORD CRITERIA</Text>
            {requirements.map((req, idx) => (
              <View key={idx} style={styles.checklistItem}>
                <CheckCircle
                  size={14}
                  color={req.met ? colors.verifiedDefault : colors.textMuted}
                  weight={req.met ? 'fill' : 'light'}
                />
                <Text style={[styles.checklistText, req.met && styles.checklistTextMet]}>
                  {req.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.primaryButton, isPending && styles.buttonDisabled]}
            onPress={() => void handleSubmit(onSubmit)()}
            disabled={isPending}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            {isPending ? (
              <ActivityIndicator color={colors.paperWhite} size="small" />
            ) : (
              <Text style={styles.primaryButtonText}>Update Password & Authorize</Text>
            )}
          </TouchableOpacity>

          {isSuccess && (
            <View style={styles.successBanner}>
              <Text style={styles.successText}>Password updated! Redirecting to login...</Text>
            </View>
          )}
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
  eyeButton: {
    padding: 6,
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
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
  checklistCard: {
    backgroundColor: colors.pageBg,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: 12,
    gap: 6,
  },
  checklistTitle: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checklistText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    color: colors.textMuted,
  },
  checklistTextMet: {
    color: colors.verifiedDefault,
    fontWeight: '600',
  },
  primaryButton: {
    minHeight: 50,
    borderRadius: radii.sm,
    backgroundColor: colors.accentDefault,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
    color: colors.paperWhite,
    letterSpacing: 0.3,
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
});
