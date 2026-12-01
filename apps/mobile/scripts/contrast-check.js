/**
 * WCAG 2.1 Contrast Checker
 * Reads token values from tokens.ts equivalents and prints every
 * foreground/background pair used in:
 *   HomeHeader, search bar, trust strip, hero card, tab bar, theme switcher
 * for BOTH light and dark themes, plus Before/After & Vermilion options.
 *
 * Run: node apps/mobile/scripts/contrast-check.js
 */

// ─── Token values (from apps/mobile/src/theme/tokens.ts) ────────────────────
const benchTokens = {
  paperCanvas: '#F4F1EA',
  paperSurface: '#FDFCF8',
  paperElevated: '#FFFFFF',
  paperSubtle: '#EDE9DF',
  inkPrimary: '#111110',
  inkSecondary: '#1C1B18',
  inkElevated: '#252420',
  greyDark: '#3D3B35',
  greyMuted: '#7A7669',
  greyLight: '#B0ADA3',
  greyHairline: '#E8E4DC',
  greyBorder: '#D6D2C8',
  greyBorderDark: '#2D2B27',
  vermilion: '#FF4B1F',
  vermilionHover: '#E83E14',
  vermilionSubtle: '#FFF0EC',
  tealDefault: '#0F766E',
  tealDark: '#14B8A6',
  amberDefault: '#D97706',
};

const light = {
  bgCanvas: benchTokens.paperCanvas,
  bgSurface: benchTokens.paperSurface,
  cardBg: benchTokens.paperSurface,
  heroBg: '#FFFFFF',
  textPrimary: benchTokens.inkPrimary,
  textSecondary: benchTokens.greyDark,
  textMuted: benchTokens.greyMuted,
  textPlaceholder: '#6A665A',
  brandMark: benchTokens.tealDefault,
  accentDefault: benchTokens.vermilion,
  primary: benchTokens.vermilion,
  borderDefault: benchTokens.greyBorder,
  pillBg: '#FFFFFF',
  tabInactive: benchTokens.greyMuted,
  white: '#FFFFFF',
};

const dark = {
  bgCanvas: benchTokens.inkPrimary,
  bgSurface: benchTokens.inkSecondary,
  cardBg: benchTokens.inkSecondary,
  heroBg: '#1A1D1C',
  textPrimary: benchTokens.paperSurface, // '#FDFCF8'
  textSecondary: benchTokens.greyLight, // '#B0ADA3'
  textMuted: benchTokens.greyMuted, // '#7A7669'
  textPlaceholder: '#8A867A',
  brandMark: benchTokens.tealDark, // '#14B8A6'
  accentDefault: '#FF6B2B',
  primary: '#FF6B2B',
  borderDefault: benchTokens.greyBorderDark,
  pillBg: '#171918',
  tabInactive: '#888E8B',
  white: '#FFFFFF',
};

// ─── WCAG luminance + contrast ───────────────────────────────────────────────
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  if (h.length === 3) {
    return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
  }
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function pass(ratio, target) {
  return ratio >= target ? 'PASS' : 'FAIL';
}

function printPairs(label, pairs) {
  console.log(`\n${'='.repeat(82)}`);
  console.log(`  ${label}`);
  console.log('='.repeat(82));
  console.log(
    '  Component / Element'.padEnd(40) +
      'FG'.padEnd(10) +
      'BG'.padEnd(10) +
      'Ratio'.padEnd(8) +
      'Target    Result',
  );
  console.log('  ' + '-'.repeat(80));

  for (const { label: lbl, fg, bg, target } of pairs) {
    const r = contrastRatio(fg, bg);
    const tLabel = target === 4.5 ? '4.5:1 txt' : '3.0:1 ui ';
    console.log(
      `  ${lbl.padEnd(40)}${fg.padEnd(10)}${bg.padEnd(10)}${r.toFixed(2).padEnd(8)}${tLabel}  ${pass(r, target)}`,
    );
  }
}

// ─── Light mode pairs (AFTER fixes) ──────────────────────────────────────────
const lightPairs = [
  {
    label: 'Header - logo monogram (brandMark)',
    fg: light.brandMark,
    bg: light.bgCanvas,
    target: 3,
  },
  {
    label: 'Header - logo wordmark (textPrimary)',
    fg: light.textPrimary,
    bg: light.bgCanvas,
    target: 4.5,
  },
  {
    label: 'Header - tagline (textSecondary)',
    fg: light.textSecondary,
    bg: light.bgCanvas,
    target: 4.5,
  },
  { label: 'Search - icon (textMuted)', fg: light.textMuted, bg: light.cardBg, target: 3 },
  {
    label: 'Search - placeholder (textPlaceholder)',
    fg: light.textPlaceholder,
    bg: light.cardBg,
    target: 4.5,
  },
  {
    label: 'Search - input border (borderDefault)',
    fg: light.borderDefault,
    bg: light.bgCanvas,
    target: 3,
  },
  { label: 'Search - circle icon (white/primary)', fg: light.white, bg: light.primary, target: 3 },
  { label: 'ThemeSwitch - Moon icon', fg: light.textPrimary, bg: light.cardBg, target: 3 },
  { label: 'Notification - Bell icon', fg: light.textPrimary, bg: light.cardBg, target: 3 },
  { label: 'TrustStrip - icon (primary)', fg: light.primary, bg: light.cardBg, target: 3 },
  {
    label: 'TrustStrip - title (textPrimary)',
    fg: light.textPrimary,
    bg: light.cardBg,
    target: 4.5,
  },
  {
    label: 'TrustStrip - subtitle (textSecondary)',
    fg: light.textSecondary,
    bg: light.cardBg,
    target: 4.5,
  },
  { label: 'HeroCard - badge (primary)', fg: light.primary, bg: light.heroBg, target: 4.5 },
  { label: 'HeroCard - title (textPrimary)', fg: light.textPrimary, bg: light.heroBg, target: 4.5 },
  {
    label: 'HeroCard - subtitle (textSecondary)',
    fg: light.textSecondary,
    bg: light.heroBg,
    target: 4.5,
  },
  {
    label: 'HeroCard - CTA text (white/primary)*',
    fg: light.white,
    bg: light.primary,
    target: 4.5,
  },
  { label: 'TabBar - active (primary)', fg: light.primary, bg: light.pillBg, target: 3 },
  { label: 'TabBar - inactive (tabInactive)', fg: light.tabInactive, bg: light.pillBg, target: 3 },
];

// ─── Dark mode pairs (AFTER fixes) ───────────────────────────────────────────
const darkPairs = [
  { label: 'Header - logo monogram on canvas', fg: dark.brandMark, bg: dark.bgCanvas, target: 3 },
  { label: 'Header - logo monogram on surface', fg: dark.brandMark, bg: dark.bgSurface, target: 3 },
  {
    label: 'Header - logo wordmark (textPrimary)',
    fg: dark.textPrimary,
    bg: dark.bgCanvas,
    target: 4.5,
  },
  {
    label: 'Header - tagline (textSecondary)',
    fg: dark.textSecondary,
    bg: dark.bgCanvas,
    target: 4.5,
  },
  { label: 'Search - icon (textMuted)', fg: dark.textMuted, bg: dark.cardBg, target: 3 },
  {
    label: 'Search - placeholder (textPlaceholder)',
    fg: dark.textPlaceholder,
    bg: dark.cardBg,
    target: 4.5,
  },
  { label: 'Search - circle icon (white/primary)*', fg: dark.white, bg: dark.primary, target: 3 },
  { label: 'ThemeSwitch - Sun icon (accent)', fg: dark.accentDefault, bg: dark.cardBg, target: 3 },
  {
    label: 'Notification - Bell icon (textPrimary)',
    fg: dark.textPrimary,
    bg: dark.cardBg,
    target: 3,
  },
  { label: 'TrustStrip - icon (primary)', fg: dark.primary, bg: dark.cardBg, target: 3 },
  { label: 'TrustStrip - title (textPrimary)', fg: dark.textPrimary, bg: dark.cardBg, target: 4.5 },
  {
    label: 'TrustStrip - subtitle (textSecondary)',
    fg: dark.textSecondary,
    bg: dark.cardBg,
    target: 4.5,
  },
  { label: 'HeroCard - badge (primary)', fg: dark.primary, bg: dark.heroBg, target: 4.5 },
  { label: 'HeroCard - title (textPrimary)', fg: dark.textPrimary, bg: dark.heroBg, target: 4.5 },
  {
    label: 'HeroCard - subtitle (textSecondary)',
    fg: dark.textSecondary,
    bg: dark.heroBg,
    target: 4.5,
  },
  { label: 'HeroCard - CTA text (white/primary)*', fg: dark.white, bg: dark.primary, target: 4.5 },
  { label: 'TabBar - active (accent)', fg: dark.accentDefault, bg: dark.pillBg, target: 3 },
  { label: 'TabBar - inactive (tabInactive)', fg: dark.tabInactive, bg: dark.pillBg, target: 3 },
];

printPairs('LIGHT MODE (AFTER)', lightPairs);
printPairs('DARK MODE (AFTER)', darkPairs);

// ─── Before / After summary for changed items ────────────────────────────────
console.log(`\n${'='.repeat(82)}`);
console.log('  BEFORE / AFTER CONTRAST TABLE (Changed Pairs)');
console.log('='.repeat(82));
const beforeAfter = [
  {
    item: 'Tagline (Light)',
    bFg: '#64748B',
    bBg: '#F4F1EA',
    aFg: light.textSecondary,
    aBg: light.bgCanvas,
    target: 4.5,
  },
  {
    item: 'Tagline (Dark)',
    bFg: '#94A3B8',
    bBg: '#111110',
    aFg: dark.textSecondary,
    aBg: dark.bgCanvas,
    target: 4.5,
  },
  {
    item: 'Search placeholder (Light)',
    bFg: '#7A7669',
    bBg: '#FDFCF8',
    aFg: light.textPlaceholder,
    aBg: light.cardBg,
    target: 4.5,
  },
  {
    item: 'Search placeholder (Dark)',
    bFg: '#7A7669',
    bBg: '#1C1B18',
    aFg: dark.textPlaceholder,
    aBg: dark.cardBg,
    target: 4.5,
  },
  {
    item: 'Hero subtitle (Light)',
    bFg: '#7A7669',
    bBg: '#FFFFFF',
    aFg: light.textSecondary,
    aBg: light.heroBg,
    target: 4.5,
  },
  {
    item: 'Hero subtitle (Dark)',
    bFg: '#7A7669',
    bBg: '#1A1D1C',
    aFg: dark.textSecondary,
    aBg: dark.heroBg,
    target: 4.5,
  },
  {
    item: 'TrustStrip title (Dark)*',
    bFg: '#111110',
    bBg: '#FDFCF8',
    aFg: dark.textPrimary,
    aBg: dark.cardBg,
    target: 4.5,
  },
  {
    item: 'TrustStrip subtitle (Dark)*',
    bFg: '#3D3B35',
    bBg: '#FDFCF8',
    aFg: dark.textSecondary,
    aBg: dark.cardBg,
    target: 4.5,
  },
];
console.log('  Element'.padEnd(32) + 'Before'.padEnd(22) + 'After'.padEnd(22) + 'Status');
console.log('  ' + '-'.repeat(80));
for (const row of beforeAfter) {
  const bRatio = contrastRatio(row.bFg, row.bBg).toFixed(2);
  const aRatio = contrastRatio(row.aFg, row.aBg).toFixed(2);
  console.log(
    `  ${row.item.padEnd(32)}${(row.bFg + ' (' + bRatio + ':1)').padEnd(22)}${(row.aFg + ' (' + aRatio + ':1)').padEnd(22)}${pass(parseFloat(aRatio), row.target)}`,
  );
}

// ─── Vermilion options (Step 6) ──────────────────────────────────────────────
console.log(`\n${'='.repeat(82)}`);
console.log('  VERMILION BUTTON OPTIONS (Step 6 - Reported, Not Changed)');
console.log('='.repeat(82));
const vermilionCandidates = [
  { label: 'White on #FF4B1F (current light)', fg: '#FFFFFF', bg: '#FF4B1F' },
  { label: 'White on #FF6B2B (current dark)', fg: '#FFFFFF', bg: '#FF6B2B' },
  { label: 'Ink #111110 on #FF4B1F (Option a)', fg: '#111110', bg: '#FF4B1F' },
  { label: 'Ink #111110 on #FF6B2B (Option a dark)', fg: '#111110', bg: '#FF6B2B' },
  { label: 'White on #D83F1A (lightest >= 4.5:1)', fg: '#FFFFFF', bg: '#D83F1A' },
  { label: 'White on #D33812 (primaryActive)', fg: '#FFFFFF', bg: '#D33812' },
];
console.log(
  '  Candidate'.padEnd(42) + 'FG'.padEnd(10) + 'BG'.padEnd(10) + 'Ratio'.padEnd(8) + '>=4.5?',
);
console.log('  ' + '-'.repeat(80));
for (const { label: lbl, fg, bg } of vermilionCandidates) {
  const r = contrastRatio(fg, bg);
  console.log(
    `  ${lbl.padEnd(42)}${fg.padEnd(10)}${bg.padEnd(10)}${r.toFixed(2).padEnd(8)}${r >= 4.5 ? 'YES' : 'NO'}`,
  );
}
