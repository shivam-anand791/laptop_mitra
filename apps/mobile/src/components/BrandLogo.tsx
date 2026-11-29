import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Path, Line, Defs, LinearGradient, Stop } from 'react-native-svg';
import { typography } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | number;
  layout?: 'horizontal' | 'vertical' | 'icon-only';
  showTagline?: boolean;
  accentColor?: string;
  textColor?: string;
  glow?: boolean;
}

export default function BrandLogo({
  size = 'md',
  layout = 'horizontal',
  showTagline = true,
  accentColor,
  textColor,
  glow = false,
}: BrandLogoProps) {
  const { colors, isDark } = useTheme();

  // Dimensions based on size preset
  const dim = typeof size === 'number'
    ? size
    : size === 'sm'
    ? 26
    : size === 'md'
    ? 38
    : size === 'lg'
    ? 64
    : 92;

  const primaryStroke = accentColor || colors.primary;
  const secondaryStroke = isDark ? '#FFFFFF' : '#141413';
  const finalTextColor = textColor || (isDark ? '#F4F5F4' : '#141413');

  // SVG dimensions: 80 x 72 base
  const svgWidth = dim;
  const svgHeight = Math.round((dim * 72) / 80);

  const iconElement = (
    <View style={[styles.iconWrap, glow && styles.glowWrap]}>
      <Svg
        width={svgWidth}
        height={svgHeight}
        viewBox="0 0 80 72"
        fill="none"
      >
        <Defs>
          <LinearGradient id="orangeGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#FFA05C" />
            <Stop offset="50%" stopColor="#FF6B2B" />
            <Stop offset="100%" stopColor="#E04800" />
          </LinearGradient>
        </Defs>

        {/* 1. Laptop Screen (Upper Chassis) */}
        <Rect
          x="20"
          y="6"
          width="40"
          height="26"
          rx="3.5"
          stroke="url(#orangeGrad)"
          strokeWidth="2.8"
          fill="none"
        />
        {/* Inner Screen Bezel Highlight */}
        <Line
          x1="26"
          y1="28"
          x2="54"
          y2="28"
          stroke={primaryStroke}
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* 2. Laptop Keyboard Base (Plate & Trackpad) */}
        <Path
          d="M 13 36 L 67 36 L 62 42 L 18 42 Z"
          stroke={primaryStroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Trackpad Notch */}
        <Line
          x1="36"
          y1="42"
          x2="44"
          y2="42"
          stroke="url(#orangeGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* 3. Certified Workbench Surface */}
        <Line
          x1="6"
          y1="46"
          x2="74"
          y2="46"
          stroke={primaryStroke}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Desk Under-Rail Support */}
        <Line
          x1="12"
          y1="50"
          x2="68"
          y2="50"
          stroke={secondaryStroke}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* 4. Left Workbench Trestle Desk Legs */}
        <Line
          x1="16"
          y1="50"
          x2="8"
          y2="69"
          stroke={primaryStroke}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <Line
          x1="24"
          y1="50"
          x2="28"
          y2="69"
          stroke={secondaryStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <Line
          x1="12"
          y1="61"
          x2="26"
          y2="61"
          stroke={primaryStroke}
          strokeWidth="1.8"
        />

        {/* 5. Right Workbench Trestle Desk Legs */}
        <Line
          x1="64"
          y1="50"
          x2="72"
          y2="69"
          stroke={primaryStroke}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <Line
          x1="56"
          y1="50"
          x2="52"
          y2="69"
          stroke={secondaryStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <Line
          x1="54"
          y1="61"
          x2="68"
          y2="61"
          stroke={primaryStroke}
          strokeWidth="1.8"
        />
      </Svg>
    </View>
  );

  if (layout === 'icon-only') {
    return iconElement;
  }

  const titleFontSize = dim >= 64 ? 26 : dim >= 38 ? 19 : 16;
  const tagFontSize = dim >= 64 ? 9 : 8;

  if (layout === 'vertical') {
    return (
      <View style={styles.verticalContainer}>
        {iconElement}
        <View style={styles.verticalTextWrap}>
          <Text
            style={[
              styles.brandTitle,
              {
                color: finalTextColor,
                fontSize: titleFontSize,
                letterSpacing: 2,
              },
            ]}
          >
            LAPTOP MITRA
          </Text>
          {showTagline && (
            <Text
              style={[
                styles.brandTagline,
                {
                  color: primaryStroke,
                  fontSize: tagFontSize,
                  letterSpacing: 1.2,
                },
              ]}
            >
              THE CERTIFIED BENCH • REFURBISHED IN INDIA
            </Text>
          )}
        </View>
      </View>
    );
  }

  // Default: Horizontal Layout
  return (
    <View style={styles.horizontalContainer}>
      {iconElement}
      <View style={styles.horizontalTextWrap}>
        <Text
          style={[
            styles.brandTitle,
            {
              color: finalTextColor,
              fontSize: titleFontSize,
              letterSpacing: 0.8,
            },
          ]}
        >
          LAPTOP MITRA
        </Text>
        {showTagline && (
          <Text
            style={[
              styles.brandTagline,
              {
                color: primaryStroke,
                fontSize: tagFontSize,
                letterSpacing: 0.6,
              },
            ]}
          >
            THE CERTIFIED BENCH • REFURBISHED IN INDIA
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  horizontalTextWrap: {
    justifyContent: 'center',
    gap: 2,
  },
  verticalContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  verticalTextWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowWrap: {
    shadowColor: '#FF6B2B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  brandTitle: {
    fontFamily: typography.fontFamilies.serif,
    fontWeight: '800',
    lineHeight: undefined,
  },
  brandTagline: {
    fontFamily: typography.fontFamilies.mono,
    fontWeight: '700',
  },
});
