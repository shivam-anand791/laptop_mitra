import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, ShieldCheck, ArrowRight, ArrowCounterClockwise } from 'phosphor-react-native';
import { AuthStackParamList, AuthNavigationProp } from '../../navigation/types';
import { apiClient } from '../../api/client';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const otpSchema = z.object({
  otp: z.string().length(6, 'Verification code must be exactly 6 digits'),
});

type OTPFormData = z.infer<typeof otpSchema>;
type OTPVerificationRouteProp = RouteProp<AuthStackParamList, 'OTPVerification'>;

export default function OTPVerificationScreen() {
  const route = useRoute<OTPVerificationRouteProp>();
  const navigation = useNavigation<AuthNavigationProp>();
  const { email, mode } = route.params;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OTPFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: '',
    },
  });

  const onSubmit = async (data: OTPFormData) => {
    setIsSubmitting(true);
    try {
      if (mode === 'reset') {
        const res = await apiClient.verifyPasswordResetOtp(email, data.otp);
        navigation.navigate('ResetPassword', { token: res.grantToken, email });
      } else {
        await apiClient.verifyEmailOtp(data.otp);
        Alert.alert(
          'Email Verified',
          'Your email address has been verified successfully on the Certified Bench.',
          [{ text: 'Continue to Sign In', onPress: () => navigation.navigate('Login') }],
        );
      }
    } catch (err: any) {
      Alert.alert('Verification Failed', err?.message || 'Invalid or expired code. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resendOTP = async () => {
    setIsResending(true);
    try {
      if (mode === 'reset') {
        await apiClient.requestPasswordResetOtp(email);
      } else {
        await apiClient.requestEmailVerificationOtp();
      }
      Alert.alert('Code Dispatched', 'A new 6-digit verification code has been dispatched to your email.');
    } catch (err: any) {
      Alert.alert('Unable to Resend', err?.message || 'Please wait before requesting another code.');
    } finally {
      setIsResending(false);
    }
  };

  const goBack = () => navigation.goBack();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          onPress={goBack}
          style={styles.backButton}
          activeOpacity={0.8}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={18} color={colors.textPrimary} weight="light" />
          <Text style={styles.backText}>BACK</Text>
        </TouchableOpacity>

        {/* Brand & Security Header */}
        <View style={styles.header}>
          <View style={styles.badgePill}>
            <ShieldCheck size={13} color={colors.accentDefault} weight="regular" />
            <Text style={styles.badgePillText}>2FA VERIFICATION CODE • 10-MIN TTL</Text>
          </View>
          <Text style={styles.logo}>LaptopMitra</Text>
          <Text style={styles.subtitle}>Enter the 6-digit bench authorization code.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.description}>
            <Text style={styles.descText}>
              We have dispatched a 6-digit authorization code to:
            </Text>
            <Text style={styles.emailText}>{email}</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>6-DIGIT CODE</Text>
            <Controller
              control={control}
              name="otp"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={[styles.inputWrapper, errors.otp && styles.inputWrapperError]}>
                  <TextInput
                    style={styles.otpInput}
                    placeholder="000000"
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize="none"
                    autoComplete="one-time-code"
                    keyboardType="numeric"
                    maxLength={6}
                    returnKeyType="go"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    onSubmitEditing={() => void handleSubmit(onSubmit)()}
                  />
                </View>
              )}
            />
            {errors.otp && <Text style={styles.errorText}>{errors.otp.message}</Text>}
          </View>

          <TouchableOpacity
            style={[styles.button, isSubmitting && styles.buttonDisabled]}
            onPress={() => void handleSubmit(onSubmit)()}
            disabled={isSubmitting}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Verify authorization code"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <View style={styles.btnContentRow}>
                <Text style={styles.buttonText}>VERIFY & AUTHORIZE</Text>
                <ArrowRight size={14} color="#FFFFFF" weight="bold" />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={resendOTP}
            disabled={isResending}
            style={styles.resendContainer}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ArrowCounterClockwise size={13} color={colors.accentDefault} weight="regular" />
            <Text style={styles.resendText}>Didn&apos;t receive code?</Text>
            <Text style={[styles.resendLink, isResending && { opacity: 0.5 }]}>
              {isResending ? 'Sending...' : 'Resend Code'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.note}>
          <Text style={styles.noteText}>
            Bench codes are valid for 10 minutes. If not visible in your inbox, please check your spam folder.
          </Text>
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
    paddingVertical: 36,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.md,
    alignSelf: 'flex-start',
  },
  backText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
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
  logo: {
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
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.sm, // 4px
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.lg,
    gap: 16,
  },
  description: {
    alignItems: 'center',
    gap: 4,
  },
  descText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emailText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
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
    height: 48, // 48pt
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.xs,
    backgroundColor: colors.bgCanvas,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputWrapperError: {
    borderColor: colors.danger,
    backgroundColor: '#FEF2F2',
  },
  otpInput: {
    width: '100%',
    height: '100%',
    fontFamily: typography.fontFamilies.mono,
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    letterSpacing: 10,
  },
  errorText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 9,
    color: colors.danger,
    marginTop: 2,
    textAlign: 'center',
  },
  button: {
    height: 44, // 44pt
    borderRadius: radius.xs,
    backgroundColor: colors.accentDefault,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  resendText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
  resendLink: {
    fontFamily: typography.fontFamilies.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentDefault,
  },
  note: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  noteText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
  },
});
