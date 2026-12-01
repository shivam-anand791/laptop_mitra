import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import { typography } from '../theme/tokens';
import { MONOGRAM_PATHS, WORDMARK_PATH_D } from './brandLogoPaths';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | number;
  height?: number;
  layout?: 'horizontal' | 'vertical' | 'icon-only';
  showTagline?: boolean;
  showBadge?: boolean;
  badgeText?: string;
  accentColor?: string;
  textColor?: string;
  glow?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

const LOGO_VIEWBOX_WIDTH = 719;
const LOGO_VIEWBOX_HEIGHT = 197;
const LOGO_ASPECT_RATIO = LOGO_VIEWBOX_WIDTH / LOGO_VIEWBOX_HEIGHT; // ~3.65

export default function BrandLogo({
  size = 'md',
  height: explicitHeight,
  showBadge = false,
  badgeText = 'Certified Store',
  glow = false,
  accentColor,
  textColor,
  onPress,
  style,
}: BrandLogoProps) {
  const { colors, isDark } = useTheme();

  // Dimensions based on preset or explicit height
  let logoHeight: number;
  if (explicitHeight) {
    logoHeight = explicitHeight;
  } else if (typeof size === 'number') {
    logoHeight = size;
  } else {
    switch (size) {
      case 'sm':
        logoHeight = 24;
        break;
      case 'lg':
        logoHeight = 44;
        break;
      case 'xl':
        logoHeight = 56;
        break;
      case 'md':
      default:
        logoHeight = 32;
        break;
    }
  }

  const logoWidth = Math.round(logoHeight * LOGO_ASPECT_RATIO);
  const markFill = accentColor || colors.brandMark;
  const wordmarkFill = textColor || colors.textPrimary;

  const content = (
    <View
      style={[styles.container, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Laptop Mitra"
    >
      {glow && (
        <View
          style={[
            styles.glowAura,
            {
              width: logoWidth + 24,
              height: logoHeight + 24,
              backgroundColor: isDark ? 'rgba(20, 184, 166, 0.2)' : 'rgba(15, 118, 110, 0.12)',
            },
          ]}
        />
      )}

      <Svg
        width={logoWidth}
        height={logoHeight}
        viewBox={`0 0 ${LOGO_VIEWBOX_WIDTH} ${LOGO_VIEWBOX_HEIGHT}`}
      >
        {/* Monogram Laptop [LM] */}
        <G id="monogram" fill={markFill}>
          <Path fillRule="evenodd" d={MONOGRAM_PATHS.screenShell} />
          <Path d={MONOGRAM_PATHS.letterL} />
          <Path d={MONOGRAM_PATHS.letterM} />
          <Path d={MONOGRAM_PATHS.baseDeck} />
        </G>

        {/* Wordmark "Laptop Mitra" */}
        <G id="wordmark" fill={wordmarkFill} fillRule="evenodd">
          <Path d={WORDMARK_PATH_D} />
        </G>
      </Svg>

      {showBadge && (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: isDark ? 'rgba(20, 184, 166, 0.15)' : '#CCFBF1',
              borderColor: isDark ? 'rgba(20, 184, 166, 0.4)' : '#0F766E',
            },
          ]}
        >
          <View style={[styles.badgePulseDot, { backgroundColor: isDark ? '#2DD4BF' : '#0F766E' }]} />
          <Text style={[styles.badgeText, { color: isDark ? '#2DD4BF' : '#0F766E' }]}>
            {badgeText}
          </Text>
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Laptop Mitra"
      >
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  glowAura: {
    position: 'absolute',
    borderRadius: 999,
    alignSelf: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4.5,
    paddingHorizontal: 7.5,
    paddingVertical: 2.5,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgePulseDot: {
    width: 5.5,
    height: 5.5,
    borderRadius: 3,
  },
  badgeText: {
    fontFamily: typography.fontFamilies.sans,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
