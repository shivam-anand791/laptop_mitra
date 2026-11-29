/**
 * "The Certified Bench" Design Tokens for LaptopMitra Mobile
 * Warm paper canvas (#F4F1EA), ink typography (#111110), vermilion signal (#FF4B1F),
 * quiet teal verified (#0F766E), strict 4pt spacing, and authentic condition grade stamps.
 */

import {
  colors as sharedColors,
  spacing as sharedSpacing,
  radius as sharedRadius,
  mobileShadows,
  typography as sharedTypography,
  accessibility as sharedAccessibility,
  motion as sharedMotion,
} from '@laptopmitra/tokens';

export const benchTokens = {
  // Primitives
  paperCanvas: '#F4F1EA',
  paperSurface: '#FDFCF8',
  paperElevated: '#FFFFFF',
  paperSubtle: '#EDE9DF',
  inkPrimary: '#111110',
  inkSecondary: '#1C1B18',
  inkElevated: '#252420',
  inkSubtle: '#0D0D0C',
  greyDark: '#3D3B35',
  greyMuted: '#7A7669',
  greyLight: '#B0ADA3',
  greyHairline: '#E8E4DC',
  greyBorder: '#D6D2C8',
  greyBorderDark: '#2D2B27',
  vermilion: '#FF4B1F',
  vermilionHover: '#E83E14',
  vermilionSubtle: '#FFF0EC',
  vermilionBorder: '#FFBFAE',
  tealDefault: '#0F766E',
  tealSubtle: '#CCFBF1',
  tealBorder: '#99F6E4',
  tealDark: '#14B8A6',
  amberDefault: '#D97706',
  amberSubtle: '#FFFBEB',
  greenDefault: '#16A34A',
  greenSubtle: '#F0FDF4',
  redDefault: '#DC2626',
  redSubtle: '#FEF2F2',
  violetDefault: '#6D28D9',
  violetSubtle: '#EDE9FE',
} as const;

export const colors = {
  // Brand — Vermilion Signal (#FF4B1F) replaces old blue
  primary: benchTokens.vermilion,
  primaryHover: benchTokens.vermilionHover,
  primaryActive: '#D33812',
  primaryLight: benchTokens.vermilionSubtle,
  primaryBorder: benchTokens.vermilionBorder,

  // Technical Navy / Ink
  navy: benchTokens.inkPrimary,
  navyHover: benchTokens.inkSecondary,
  navyLight: benchTokens.paperSubtle,
  inkDark: benchTokens.inkPrimary,

  // Canvas & Surfaces — Warm Paper & Workshop Surfaces
  pageBg: benchTokens.paperCanvas,
  cardBg: benchTokens.paperSurface,
  cardBorder: benchTokens.greyBorder,
  cardBorderLight: benchTokens.greyHairline,
  creamDarker: benchTokens.paperSubtle,
  surfaceElevated: benchTokens.paperElevated,
  surfaceSubtle: benchTokens.paperSubtle,
  pureWhite: '#FFFFFF',

  // Certified Bench Aliases
  bgCanvas: benchTokens.paperCanvas,
  bgSurface: benchTokens.paperSurface,
  paperElevated: benchTokens.paperElevated,
  inkBase: benchTokens.inkPrimary,
  accentDefault: benchTokens.vermilion,
  accentSubtle: benchTokens.vermilionSubtle,
  accentBorder: benchTokens.vermilionBorder,
  borderDefault: benchTokens.greyBorder,
  borderHairline: benchTokens.greyHairline,
  verifiedDefault: benchTokens.tealDefault,

  // Text Hierarchy — Ink Primary (#111110)
  textPrimary: benchTokens.inkPrimary,
  textSecondary: benchTokens.greyDark,
  textMuted: benchTokens.greyMuted,
  textWhite: benchTokens.paperSurface,
  textNavy: benchTokens.inkPrimary,
  textInverse: benchTokens.paperSurface,

  // Verified & Inspection (Quiet Teal)
  verified: benchTokens.tealDefault,
  verifiedSubtle: benchTokens.tealSubtle,
  verifiedBorder: benchTokens.tealBorder,

  // Condition Grades
  gradeAplus: benchTokens.vermilion,
  gradeA: benchTokens.amberDefault,
  gradeB: benchTokens.greyMuted,
  gradeAplusBg: benchTokens.vermilionSubtle,
  gradeABg: benchTokens.amberSubtle,
  gradeBBg: benchTokens.paperCanvas,

  // Referral Tiers
  tierBasic: benchTokens.greyMuted,
  tierGold: benchTokens.amberDefault,
  tierPlatinum: benchTokens.violetDefault,

  // Interactive States
  states: sharedColors.states,

  // Semantic Status
  green: benchTokens.greenDefault,
  greenText: benchTokens.greenDefault,
  greenLight: benchTokens.greenSubtle,
  greenBorder: '#86EFAC',

  orange: benchTokens.amberDefault,
  orangeText: benchTokens.amberDefault,
  orangeLight: benchTokens.amberSubtle,
  orangeBorder: '#FDE68A',

  danger: benchTokens.redDefault,
  dangerText: benchTokens.redDefault,
  dangerLight: benchTokens.redSubtle,
  dangerBorder: '#FCA5A5',

  info: benchTokens.tealDefault,
  infoText: benchTokens.tealDefault,
  infoLight: benchTokens.tealSubtle,
  infoBorder: benchTokens.tealBorder,

  // Semantic Certified Bench additions
  paperWhite: '#FFFFFF',
  paperCanvas: benchTokens.paperCanvas,
  paperCard: benchTokens.paperSurface,

  // Floating Navigation & Dock
  pillBg: 'rgba(255, 255, 255, 0.96)',
  pillBorder: 'rgba(0, 0, 0, 0.08)',
  pillActive: 'rgba(255, 75, 31, 0.12)',
  pillActiveText: benchTokens.vermilion,
  tabInactive: benchTokens.greyMuted,
};

export interface ThemeColors {
  primary: string;
  primaryHover: string;
  primaryActive: string;
  primaryLight: string;
  primaryBorder: string;
  navy: string;
  navyHover: string;
  navyLight: string;
  inkDark: string;
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  cardBorderLight: string;
  creamDarker: string;
  surfaceElevated: string;
  surfaceSubtle: string;
  pureWhite: string;
  bgCanvas: string;
  bgSurface: string;
  paperElevated: string;
  inkBase: string;
  accentDefault: string;
  accentSubtle: string;
  accentBorder: string;
  borderDefault: string;
  borderHairline: string;
  verifiedDefault: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textWhite: string;
  textNavy: string;
  textInverse: string;
  verified: string;
  verifiedSubtle: string;
  verifiedBorder: string;
  gradeAplus: string;
  gradeA: string;
  gradeB: string;
  gradeAplusBg: string;
  gradeABg: string;
  gradeBBg: string;
  tierBasic: string;
  tierGold: string;
  tierPlatinum: string;
  states: any;
  green: string;
  greenText: string;
  greenLight: string;
  greenBorder: string;
  orange: string;
  orangeText: string;
  orangeLight: string;
  orangeBorder: string;
  danger: string;
  dangerText: string;
  dangerLight: string;
  dangerBorder: string;
  info: string;
  infoText: string;
  infoLight: string;
  infoBorder: string;
  paperWhite: string;
  paperCanvas: string;
  paperCard: string;
  pillBg: string;
  pillBorder: string;
  pillActive: string;
  pillActiveText: string;
  tabInactive: string;
}

export const lightColors: ThemeColors = colors;

export const darkColors: ThemeColors = {
  // Brand — Vibrant Warm Terracotta / Obsidian Orange
  primary: '#FF6B2B',
  primaryHover: '#FF7F47',
  primaryActive: '#F25C19',
  primaryLight: '#2A180E',
  primaryBorder: '#663014',

  // Technical Navy / Ink (Light Stone / Off-White in dark mode)
  navy: '#F4F5F4',
  navyHover: '#E2E5E3',
  navyLight: '#202422',
  inkDark: '#F4F5F4',

  // Canvas & Surfaces — Deep Charcoal / Obsidian
  pageBg: '#0E100F',
  cardBg: '#171918',
  cardBorder: '#2A2E2C',
  cardBorderLight: '#1F2221',
  creamDarker: '#1F2221',
  surfaceElevated: '#202422',
  surfaceSubtle: '#1A1D1C',
  pureWhite: '#171918',

  // Certified Bench Aliases
  bgCanvas: '#0E100F',
  bgSurface: '#171918',
  paperElevated: '#202422',
  inkBase: '#F4F5F4',
  accentDefault: '#FF6B2B',
  accentSubtle: '#2A180E',
  accentBorder: '#663014',
  borderDefault: '#2A2E2C',
  borderHairline: '#1F2221',
  verifiedDefault: '#14B8A6',

  // Text Hierarchy
  textPrimary: '#F4F5F4',
  textSecondary: '#C2C7C4',
  textMuted: '#888E8B',
  textWhite: '#FFFFFF',
  textNavy: '#F4F5F4',
  textInverse: '#141615',

  // Verified & Inspection (Bright Emerald / Quiet Teal)
  verified: '#14B8A6',
  verifiedSubtle: '#0C2B27',
  verifiedBorder: '#1A534C',

  // Condition Grades
  gradeAplus: '#FF6B2B',
  gradeA: '#F59E0B',
  gradeB: '#888E8B',
  gradeAplusBg: '#2A180E',
  gradeABg: '#2A220E',
  gradeBBg: '#1F2221',

  // Referral Tiers
  tierBasic: '#888E8B',
  tierGold: '#F59E0B',
  tierPlatinum: '#A78BFA',

  // Interactive States
  states: sharedColors.states,

  // Semantic Status
  green: '#22C55E',
  greenText: '#4ADE80',
  greenLight: '#0E2A18',
  greenBorder: '#166534',

  orange: '#F59E0B',
  orangeText: '#FBBF24',
  orangeLight: '#2A200B',
  orangeBorder: '#78350F',

  danger: '#EF4444',
  dangerText: '#F87171',
  dangerLight: '#2A1212',
  dangerBorder: '#7F1D1D',

  info: '#14B8A6',
  infoText: '#2DD4BF',
  infoLight: '#0C2B27',
  infoBorder: '#115E59',

  // Semantic Certified Bench additions
  paperWhite: '#202422',
  paperCanvas: '#0E100F',
  paperCard: '#171918',

  // Floating Navigation & Dock
  pillBg: 'rgba(23, 25, 24, 0.94)',
  pillBorder: 'rgba(255, 255, 255, 0.12)',
  pillActive: 'rgba(255, 107, 43, 0.2)',
  pillActiveText: '#FF6B2B',
  tabInactive: '#888E8B',
};

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
  massive: 64,
} as const;

export const radius = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 6,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
} as const;

export const radii = radius;

export const fontFamilies = {
  frauncesBold: 'Fraunces_700Bold',
  frauncesRegular: 'Fraunces_400Regular',
  frauncesItalic: 'Fraunces_400Regular_Italic',
  instrumentSansBold: 'InstrumentSans_700Bold',
  instrumentSansSemiBold: 'InstrumentSans_600SemiBold',
  instrumentSansMedium: 'InstrumentSans_500Medium',
  instrumentSansRegular: 'InstrumentSans_400Regular',
  jetbrainsMonoBold: 'JetBrainsMono_500Medium',
  jetbrainsMonoRegular: 'JetBrainsMono_400Regular',
} as const;

export const shadows = {
  none: mobileShadows.none,
  xs: mobileShadows.xs,
  sm: mobileShadows.sm,
  md: mobileShadows.md,
  lg: mobileShadows.lg,
  card: mobileShadows.card,
  cardHover: mobileShadows.cardHover,
} as const;

export const typography = {
  displayLg: {
    fontFamily: fontFamilies.frauncesBold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.textPrimary,
  },
  displayMd: {
    fontFamily: fontFamilies.frauncesBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.textPrimary,
  },
  displayItalic: {
    fontFamily: fontFamilies.frauncesItalic,
    fontSize: 20,
    lineHeight: 26,
    color: colors.textSecondary,
  },
  h1: {
    fontFamily: fontFamilies.instrumentSansBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.textPrimary,
  },
  h2: {
    fontFamily: fontFamilies.instrumentSansSemiBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  h3: {
    fontFamily: fontFamilies.instrumentSansSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  body: {
    fontFamily: fontFamilies.instrumentSansRegular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  bodyBold: {
    fontFamily: fontFamilies.instrumentSansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textPrimary,
  },
  caption: {
    fontFamily: fontFamilies.instrumentSansRegular,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textMuted,
  },
  monoPrice: {
    fontFamily: fontFamilies.jetbrainsMonoBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  monoSpec: {
    fontFamily: fontFamilies.jetbrainsMonoRegular,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textSecondary,
  },
  badge: {
    fontFamily: fontFamilies.jetbrainsMonoBold,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  fontFamilies: {
    display: fontFamilies.frauncesBold,
    body: fontFamilies.instrumentSansRegular,
    serif: fontFamilies.frauncesBold,
    serifItalic: fontFamilies.frauncesItalic,
    sans: fontFamilies.instrumentSansRegular,
    sansMedium: fontFamilies.instrumentSansMedium,
    sansSemiBold: fontFamilies.instrumentSansSemiBold,
    sansBold: fontFamilies.instrumentSansBold,
    mono: fontFamilies.jetbrainsMonoRegular,
    monoBold: fontFamilies.jetbrainsMonoBold,
  },
} as const;

export const accessibility = {
  minTouchTarget: sharedAccessibility.minTouchTargetMobile,
  maxFontMultiplier: sharedAccessibility.textScaling.maxMultiplier,
  reducedMotion: sharedAccessibility.reducedMotion,
} as const;

export {
  sharedColors,
  sharedSpacing,
  sharedRadius,
  sharedTypography,
  sharedAccessibility,
  sharedMotion,
};
