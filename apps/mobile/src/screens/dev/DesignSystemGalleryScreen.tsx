import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Animated,
} from 'react-native';
import {
  benchSpringConfigs,
  animatePressIn,
  animatePressOut,
  animateStampImprint,
  animateBadgeBounce,
  mobileMotionDurations,
} from '../../theme/motion';

/**
 * DEV-ONLY IN-APP DESIGN SYSTEM GALLERY SCREEN
 * Concept: "The Certified Bench"
 * Visual & Motion source of truth for LaptopMitra Mobile
 */

// 1. Certified Bench Design Tokens
const BENCH_LIGHT = {
  bgCanvas: '#F4F1EA',
  bgSurface: '#FDFCF8',
  bgSurfaceElevated: '#FFFFFF',
  bgSurfaceSubtle: '#EDE9DF',
  textPrimary: '#111110',
  textSecondary: '#3D3B35',
  textMuted: '#7A7669',
  textDisabled: '#B0ADA3',
  textInverse: '#FDFCF8',
  accentDefault: '#FF4B1F', // Vermilion signal
  accentHover: '#E83E14',
  accentSubtle: '#FFF0EC',
  accentBorder: '#FFBFAE',
  verifiedDefault: '#0F766E', // Quiet teal
  verifiedSubtle: '#CCFBF1',
  borderDefault: '#D6D2C8',
  borderHairline: '#E8E4DC',
  borderStrong: '#A8A49B',
  statusSuccess: '#16A34A',
  statusSuccessBg: '#F0FDF4',
  statusError: '#DC2626',
  statusErrorBg: '#FEF2F2',
  statusWarning: '#D97706',
  statusWarningBg: '#FFFBEB',
};

const BENCH_DARK = {
  bgCanvas: '#111110', // Deep ink canvas
  bgSurface: '#1C1B18',
  bgSurfaceElevated: '#252420',
  bgSurfaceSubtle: '#0D0D0C',
  textPrimary: '#FDFCF8',
  textSecondary: '#C4BFB5',
  textMuted: '#7A7669',
  textDisabled: '#3D3B35',
  textInverse: '#111110',
  accentDefault: '#FF4B1F', // Same vermilion signal in dark
  accentHover: '#FF6B44',
  accentSubtle: '#2D1A14',
  accentBorder: '#5C2810',
  verifiedDefault: '#14B8A6',
  verifiedSubtle: '#042B28',
  borderDefault: '#2D2B27',
  borderHairline: '#222120',
  borderStrong: '#3D3B35',
  statusSuccess: '#16A34A',
  statusSuccessBg: '#052E16',
  statusError: '#DC2626',
  statusErrorBg: '#450A0A',
  statusWarning: '#D97706',
  statusWarningBg: '#451A03',
};

export const DesignSystemGalleryScreen: React.FC = () => {
  const [isDark, setIsDark] = useState(false);
  const theme = isDark ? BENCH_DARK : BENCH_LIGHT;

  // Motion Demo Animated Values
  const tapScale = useRef(new Animated.Value(1)).current;
  const stampScale = useRef(new Animated.Value(1)).current;
  const stampOpacity = useRef(new Animated.Value(1)).current;
  const badgeScale = useRef(new Animated.Value(1)).current;
  const [badgeCount, setBadgeCount] = useState(3);
  const [stampKey, setStampKey] = useState(0);

  const triggerTapDemo = () => {
    animatePressIn(tapScale).start(() => {
      animatePressOut(tapScale).start();
    });
  };

  const triggerStampDemo = () => {
    setStampKey((k) => k + 1);
    animateStampImprint(stampScale, stampOpacity).start();
  };

  const triggerBadgeDemo = () => {
    setBadgeCount((c) => c + 1);
    animateBadgeBounce(badgeScale).start();
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgCanvas }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Top Bar with Theme Toggle */}
      <View style={[styles.topBar, { borderBottomColor: theme.borderHairline, backgroundColor: theme.bgSurface }]}>
        <View>
          <Text style={[styles.brandMono, { color: theme.accentDefault }]}>LAPTOPMITRA • SPEC</Text>
          <Text style={[styles.screenHeading, { color: theme.textPrimary }]}>The Certified Bench</Text>
        </View>
        <TouchableOpacity
          style={[styles.themeToggle, { backgroundColor: theme.accentSubtle, borderColor: theme.accentBorder }]}
          onPress={() => setIsDark(!isDark)}
        >
          <Text style={[styles.themeToggleText, { color: theme.accentDefault }]}>
            {isDark ? '☀ WARM LIGHT' : '🌙 INK DARK'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* SECTION 1: COLOR FOUNDATIONS */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.accentDefault }]}>01. COLOR TOKENS</Text>
          <View style={styles.swatchGrid}>
            {[
              { label: 'bg.canvas', color: theme.bgCanvas },
              { label: 'bg.surface', color: theme.bgSurface },
              { label: 'accent.default', color: theme.accentDefault },
              { label: 'verified.default', color: theme.verifiedDefault },
              { label: 'text.primary', color: theme.textPrimary },
              { label: 'border.default', color: theme.borderDefault },
            ].map((s, idx) => (
              <View key={idx} style={[styles.swatchCard, { backgroundColor: theme.bgSurface, borderColor: theme.borderHairline }]}>
                <View style={[styles.swatchColor, { backgroundColor: s.color }]} />
                <Text style={[styles.swatchLabel, { color: theme.textPrimary }]}>{s.label}</Text>
                <Text style={[styles.swatchHex, { color: theme.textMuted }]}>{s.color}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* SECTION 2: ATOMIC COMPONENTS */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.accentDefault }]}>02. BUTTONS & INPUTS</Text>

          {/* Button Row */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.benchBtn, { backgroundColor: theme.accentDefault }]}>
              <Text style={[styles.benchBtnText, { color: '#FFFFFF' }]}>Primary 48pt</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.benchBtn, { backgroundColor: theme.bgSurface, borderColor: theme.borderDefault, borderWidth: 1.25 }]}>
              <Text style={[styles.benchBtnText, { color: theme.textPrimary }]}>Secondary</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.benchBtnSm, { backgroundColor: theme.accentDefault }]}>
              <Text style={[styles.benchBtnSmText, { color: '#FFFFFF' }]}>Small 44pt</Text>
            </TouchableOpacity>
          </View>

          {/* Input / Bench Field */}
          <View style={[styles.fieldContainer, { marginTop: 16 }]}>
            <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>INSPECTION SERIAL ID / PINCODE</Text>
            <View style={[styles.fieldBox, { backgroundColor: theme.bgSurfaceElevated, borderColor: theme.accentDefault }]}>
              <Text style={[styles.fieldValue, { color: theme.textPrimary }]}>560001 (Bengaluru South)</Text>
              <Text style={[styles.fieldBadge, { color: theme.verifiedDefault }]}>✓ VERIFIED</Text>
            </View>
          </View>
        </View>

        {/* SECTION 3: PHYSICAL ASSET TAGS */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.accentDefault }]}>03. BENCH ASSET IDENTIFIERS</Text>

          <View style={styles.tagRow}>
            {/* Serial Tag */}
            <View style={[styles.serialTag, { backgroundColor: theme.bgSurface, borderColor: theme.borderDefault }]}>
              <Text style={[styles.serialCode, { color: theme.accentDefault }]}>LM-0457</Text>
              <Text style={[styles.serialDivider, { color: theme.borderDefault }]}>|</Text>
              <Text style={[styles.serialDate, { color: theme.textMuted }]}>TESTED: 24 NOV 2026</Text>
            </View>

            {/* Grade Stamp */}
            <View style={[styles.gradeStamp, { backgroundColor: theme.accentSubtle, borderColor: theme.accentDefault }]}>
              <View style={[styles.gradeBadge, { backgroundColor: theme.accentDefault }]}>
                <Text style={styles.gradeBadgeText}>A+</Text>
              </View>
              <Text style={[styles.gradeText, { color: theme.accentDefault }]}>FLAWLESS CONDITION</Text>
            </View>
          </View>

          {/* Battery Health Meter */}
          <View style={[styles.batteryMeter, { backgroundColor: theme.bgSurface, borderColor: theme.borderDefault, marginTop: 10 }]}>
            <View style={[styles.batteryIcon, { borderColor: theme.verifiedDefault }]}>
              <View style={[styles.batteryFill, { backgroundColor: theme.verifiedDefault, width: '92%' }]} />
            </View>
            <Text style={[styles.batteryText, { color: theme.verifiedDefault }]}>92% CERTIFIED BATTERY HEALTH (142 CYCLES)</Text>
          </View>
        </View>

        {/* SECTION 4: PRODUCT CARDS */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.accentDefault }]}>04. CERTIFIED PRODUCT CARDS</Text>

          {/* Grid Card Preview (173pt) */}
          <View style={styles.cardPreviewRow}>
            <View style={[styles.gridCard, { backgroundColor: theme.bgSurface, borderColor: theme.borderDefault }]}>
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.cardTag, { color: theme.accentDefault }]}>LM-0457</Text>
                <View style={[styles.miniGrade, { backgroundColor: theme.accentSubtle }]}>
                  <Text style={[styles.miniGradeText, { color: theme.accentDefault }]}>A+</Text>
                </View>
              </View>
              <View style={[styles.cardImgBox, { backgroundColor: theme.bgCanvas, borderColor: theme.borderHairline }]}>
                <Text style={[styles.phLabel, { color: theme.accentDefault }]}>[ PLACEHOLDER • LM-0457 ]</Text>
                <Text style={[styles.phSub, { color: theme.textMuted }]}>MacBook Air M1</Text>
              </View>
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>MacBook Air M1 (2020)</Text>
              <Text style={[styles.cardSpec, { color: theme.textMuted }]}>8GB • 256GB • 92% Batt</Text>
              <Text style={[styles.cardPrice, { color: theme.textPrimary }]}>₹48,999</Text>
            </View>

            {/* List Card Preview (Auto Container) */}
            <View style={[styles.listCard, { backgroundColor: theme.bgSurface, borderColor: theme.borderDefault }]}>
              <View style={[styles.listThumb, { backgroundColor: theme.bgCanvas, borderColor: theme.borderHairline }]}>
                <Text style={[styles.phLabelSm, { color: theme.accentDefault }]}>LM-0382</Text>
              </View>
              <View style={styles.listCol}>
                <Text style={[styles.cardTag, { color: theme.statusWarning }]}>LM-0382 • GRADE A</Text>
                <Text style={[styles.listTitle, { color: theme.textPrimary }]}>ThinkPad T14 Gen 2</Text>
                <Text style={[styles.cardSpec, { color: theme.textMuted }]}>16GB RAM • 512GB SSD</Text>
                <Text style={[styles.cardPrice, { color: theme.textPrimary }]}>₹34,499</Text>
              </View>
            </View>
          </View>
        </View>

        {/* SECTION 5: TRUST STRIP & PHYSICAL STEPPER */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.accentDefault }]}>05. TRUST & INSPECTION STEPPER</Text>

          {/* Trust Strip */}
          <View style={[styles.trustStrip, { backgroundColor: theme.verifiedSubtle, borderColor: theme.verifiedDefault }]}>
            <Text style={[styles.trustText, { color: theme.verifiedDefault }]}>
              50+ Quality Checks • 6-Month Warranty • 7-Day Returns
            </Text>
          </View>

          {/* Stepper Card */}
          <View style={[styles.stepperCard, { backgroundColor: theme.bgSurface, borderColor: theme.borderDefault, marginTop: 12 }]}>
            {[
              { title: 'Order Verified & Payment Cleared', time: '24 Nov, 10:30 AM', done: true },
              { title: '50-Point Bench Diagnostic Passed', time: '24 Nov, 03:15 PM', done: true },
              { title: 'Dispatched via Bluedart Air', time: 'AWB: BLUEDART-849102', active: true },
              { title: 'Out for Doorstep Delivery', time: 'Expected 26 Nov', done: false },
            ].map((st, i) => (
              <View key={i} style={styles.stepRow}>
                <View style={[
                  styles.stepDot,
                  { backgroundColor: st.done ? theme.statusSuccess : (st.active ? theme.accentDefault : theme.textDisabled) }
                ]} />
                <View style={styles.stepTextCol}>
                  <Text style={[styles.stepTitle, { color: st.done || st.active ? theme.textPrimary : theme.textMuted }]}>{st.title}</Text>
                  <Text style={[styles.stepTime, { color: theme.textMuted }]}>{st.time}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* SECTION 6: MOTION & PHYSICAL PHYSICS PRESETS */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.accentDefault }]}>06. MOTION & MICRO-INTERACTIONS</Text>

          {/* Interactive Spring Test Panel */}
          <View style={[styles.motionCard, { backgroundColor: theme.bgSurface, borderColor: theme.borderDefault }]}>
            <Text style={[styles.motionHeader, { color: theme.textPrimary }]}>Interactive Spring Physics</Text>
            <Text style={[styles.motionDesc, { color: theme.textMuted }]}>
              Tap each button to trigger live physics curves (damping, mass, stiffness):
            </Text>

            <View style={styles.motionActionRow}>
              {/* Tap Scale Micro-interaction */}
              <Animated.View style={{ transform: [{ scale: tapScale }] }}>
                <TouchableOpacity
                  style={[styles.motionDemoBtn, { backgroundColor: theme.bgSurfaceElevated, borderColor: theme.borderDefault }]}
                  onPress={triggerTapDemo}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.motionDemoBtnText, { color: theme.textPrimary }]}>Tap Spring (300/15)</Text>
                </TouchableOpacity>
              </Animated.View>

              {/* Cart Badge Bounce */}
              <TouchableOpacity
                style={[styles.motionDemoBtn, { backgroundColor: theme.bgSurfaceElevated, borderColor: theme.borderDefault }]}
                onPress={triggerBadgeDemo}
                activeOpacity={0.8}
              >
                <Text style={[styles.motionDemoBtnText, { color: theme.textPrimary }]}>Increment Badge</Text>
                <Animated.View style={[styles.demoBadge, { backgroundColor: theme.accentDefault, transform: [{ scale: badgeScale }] }]}>
                  <Text style={styles.demoBadgeText}>{badgeCount}</Text>
                </Animated.View>
              </TouchableOpacity>
            </View>

            {/* Stamp Settle Micro-interaction */}
            <View style={[styles.stampDemoContainer, { borderColor: theme.borderHairline }]}>
              <TouchableOpacity
                style={[styles.motionDemoBtn, { backgroundColor: theme.accentDefault, alignSelf: 'flex-start' }]}
                onPress={triggerStampDemo}
                activeOpacity={0.85}
              >
                <Text style={[styles.motionDemoBtnText, { color: '#FFFFFF' }]}>Re-imprint Grade Stamp</Text>
              </TouchableOpacity>

              <Animated.View
                key={stampKey}
                style={[
                  styles.demoStampBox,
                  {
                    backgroundColor: theme.verifiedSubtle,
                    borderColor: theme.verifiedDefault,
                    opacity: stampOpacity,
                    transform: [{ scale: stampScale }],
                  },
                ]}
              >
                <Text style={[styles.demoStampGrade, { color: theme.verifiedDefault }]}>GRADE A+ // SEALED</Text>
                <Text style={[styles.demoStampSub, { color: theme.verifiedDefault }]}>BENCH CERTIFIED #0457</Text>
              </Animated.View>
            </View>

            {/* Timing Budgets Reference */}
            <View style={[styles.timingGrid, { borderTopColor: theme.borderHairline }]}>
              <Text style={[styles.timingTitle, { color: theme.textPrimary }]}>SPRING & TIMING BUDGETS</Text>
              <View style={styles.timingRow}>
                <Text style={[styles.timingKey, { color: theme.textMuted }]}>Touch Press:</Text>
                <Text style={[styles.timingVal, { color: theme.textPrimary }]}>{mobileMotionDurations.press}ms (scale 0.98)</Text>
              </View>
              <View style={styles.timingRow}>
                <Text style={[styles.timingKey, { color: theme.textMuted }]}>Header Morph:</Text>
                <Text style={[styles.timingVal, { color: theme.textPrimary }]}>{mobileMotionDurations.headerMorph}ms (cubic-bezier)</Text>
              </View>
              <View style={styles.timingRow}>
                <Text style={[styles.timingKey, { color: theme.textMuted }]}>Section Reveal:</Text>
                <Text style={[styles.timingVal, { color: theme.textPrimary }]}>{mobileMotionDurations.sectionReveal}ms</Text>
              </View>
              <View style={styles.timingRow}>
                <Text style={[styles.timingKey, { color: theme.textMuted }]}>Stamp Settle:</Text>
                <Text style={[styles.timingVal, { color: theme.textPrimary }]}>{mobileMotionDurations.stampSettle}ms (d:12, s:180)</Text>
              </View>
              <View style={styles.timingRow}>
                <Text style={[styles.timingKey, { color: theme.textMuted }]}>Sheet Spring:</Text>
                <Text style={[styles.timingVal, { color: theme.textPrimary }]}>d:{benchSpringConfigs.sheet.damping}, s:{benchSpringConfigs.sheet.stiffness}</Text>
              </View>
              <View style={styles.timingRow}>
                <Text style={[styles.timingKey, { color: theme.textMuted }]}>Reduced Motion:</Text>
                <Text style={[styles.timingVal, { color: theme.statusSuccess }]}>150ms Instant Opacity Fade</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  brandMono: {
    fontFamily: 'monospace',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  screenHeading: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  themeToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
  },
  themeToggleText: {
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    gap: 20,
    paddingBottom: 40,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  swatchCard: {
    width: '31%',
    padding: 8,
    borderRadius: 4,
    borderWidth: 1,
  },
  swatchColor: {
    height: 32,
    borderRadius: 2,
    marginBottom: 6,
  },
  swatchLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  swatchHex: {
    fontFamily: 'monospace',
    fontSize: 9,
    marginTop: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  benchBtn: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  benchBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  benchBtnSm: {
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  benchBtnSmText: {
    fontSize: 12,
    fontWeight: '700',
  },
  fieldContainer: {
    gap: 4,
  },
  fieldLabel: {
    fontFamily: 'monospace',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  fieldBox: {
    height: 46,
    borderWidth: 1.25,
    borderRadius: 4,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  fieldBadge: {
    fontFamily: 'monospace',
    fontSize: 10,
    fontWeight: '700',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  serialTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1.25,
    gap: 6,
  },
  serialCode: {
    fontSize: 11,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  serialDivider: {
    fontSize: 11,
  },
  serialDate: {
    fontSize: 9,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  gradeStamp: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 4,
    borderWidth: 1.25,
    gap: 6,
  },
  gradeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  gradeBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  gradeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  batteryMeter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1.25,
    gap: 8,
  },
  batteryIcon: {
    width: 24,
    height: 12,
    borderWidth: 1.25,
    borderRadius: 2,
    padding: 1.5,
  },
  batteryFill: {
    height: '100%',
    borderRadius: 1,
  },
  batteryText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  cardPreviewRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gridCard: {
    width: 173,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1.25,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTag: {
    fontSize: 9,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  miniGrade: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
  },
  miniGradeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  cardImgBox: {
    height: 90,
    borderRadius: 4,
    borderWidth: 1,
    padding: 6,
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  phLabel: {
    fontSize: 8,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  phSub: {
    fontSize: 10,
    fontWeight: '500',
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  cardSpec: {
    fontSize: 10,
    fontFamily: 'monospace',
    marginBottom: 6,
  },
  cardPrice: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  listCard: {
    flex: 1,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1.25,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  listThumb: {
    width: 60,
    height: 60,
    borderRadius: 4,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  phLabelSm: {
    fontSize: 8,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  listCol: {
    flex: 1,
  },
  listTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  trustStrip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
  },
  trustText: {
    fontSize: 11,
    fontWeight: '600',
  },
  stepperCard: {
    padding: 14,
    borderRadius: 6,
    borderWidth: 1.25,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
  },
  stepTextCol: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  stepTime: {
    fontSize: 10,
    fontFamily: 'monospace',
    marginTop: 1,
  },
  motionCard: {
    padding: 14,
    borderRadius: 6,
    borderWidth: 1.25,
    gap: 12,
  },
  motionHeader: {
    fontSize: 14,
    fontWeight: '700',
  },
  motionDesc: {
    fontSize: 11,
    lineHeight: 16,
  },
  motionActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  motionDemoBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 4,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  motionDemoBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  demoBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  demoBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  stampDemoContainer: {
    paddingTop: 8,
    borderTopWidth: 1,
    gap: 10,
  },
  demoStampBox: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    alignSelf: 'flex-start',
  },
  demoStampGrade: {
    fontSize: 12,
    fontWeight: '800',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  demoStampSub: {
    fontSize: 9,
    fontWeight: '600',
    fontFamily: 'monospace',
    marginTop: 2,
  },
  timingGrid: {
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 6,
  },
  timingTitle: {
    fontSize: 10,
    fontWeight: '800',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  timingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timingKey: {
    fontSize: 11,
  },
  timingVal: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
});

export default DesignSystemGalleryScreen;
