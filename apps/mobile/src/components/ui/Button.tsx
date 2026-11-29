import type { ReactNode } from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { colors, radius, spacing } from '../../theme/tokens';

export type ButtonVariant = 'primary' | 'navy' | 'outline' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  testID?: string;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
  testID,
}: ButtonProps) {
  const getContainerStyle = (): ViewStyle => {
    // Size
    let sizeStyle: ViewStyle;
    if (size === 'sm') {
      sizeStyle = {
        paddingVertical: spacing.xs + 2,
        paddingHorizontal: spacing.md,
        minHeight: 36,
      };
    } else if (size === 'lg') {
      sizeStyle = {
        paddingVertical: spacing.md + 2,
        paddingHorizontal: spacing.xxl,
        minHeight: 52,
        borderRadius: radius.lg,
      };
    } else {
      sizeStyle = {
        paddingVertical: spacing.sm + 2,
        paddingHorizontal: spacing.lg,
        minHeight: 44,
      };
    }

    // Variant
    let variantStyle: ViewStyle;
    switch (variant) {
      case 'navy':
        variantStyle = { backgroundColor: colors.navy };
        break;
      case 'secondary':
        variantStyle = { backgroundColor: colors.primaryLight };
        break;
      case 'outline':
        variantStyle = {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: colors.primary,
        };
        break;
      case 'ghost':
        variantStyle = { backgroundColor: 'transparent' };
        break;
      case 'danger':
        variantStyle = { backgroundColor: colors.danger };
        break;
      case 'primary':
      default:
        variantStyle = { backgroundColor: colors.primary };
        break;
    }

    return {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.md,
      opacity: disabled ? 0.55 : 1,
      ...sizeStyle,
      ...variantStyle,
      ...(fullWidth ? { width: '100%' } : {}),
    };
  };

  const getTextStyle = (): TextStyle => {
    let fontSize = 14;
    if (size === 'sm') {
      fontSize = 12;
    } else if (size === 'lg') {
      fontSize = 16;
    }

    let color: string = colors.textWhite;
    switch (variant) {
      case 'secondary':
      case 'outline':
        color = colors.primary;
        break;
      case 'ghost':
        color = colors.navy;
        break;
      case 'navy':
      case 'danger':
      case 'primary':
      default:
        color = colors.textWhite;
        break;
    }

    return {
      fontWeight: '700',
      fontSize,
      color,
    };
  };

  const spinnerColor =
    variant === 'outline' || variant === 'secondary'
      ? colors.primary
      : variant === 'ghost'
        ? colors.navy
        : colors.textWhite;

  return (
    <TouchableOpacity
      testID={testID}
      style={[getContainerStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <>
          {icon && iconPosition === 'left' && <>{icon}</>}
          <Text
            style={[
              getTextStyle(),
              icon && iconPosition === 'left' ? styles.iconLeftMargin : null,
              icon && iconPosition === 'right' ? styles.iconRightMargin : null,
              textStyle,
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === 'right' && <>{icon}</>}
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  iconLeftMargin: {
    marginLeft: spacing.xs + 2,
  },
  iconRightMargin: {
    marginRight: spacing.xs + 2,
  },
});
