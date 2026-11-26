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
} as const;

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
