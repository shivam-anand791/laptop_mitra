/**
 * Laptop Mitra Mobile Motion Suite
 * "The Mechanical Workshop" Motion Tokens & Physics Presets
 * Physical feedback, Reanimated 4 curve presets, and strict reduced-motion guards.
 */

import { Animated, Easing, AccessibilityInfo } from 'react-native';
import { motion as sharedMotion } from '@laptopmitra/tokens';

export const mobileMotionDurations = {
  ...sharedMotion.durations,
  press: 100,
  headerMorph: 150,
  sectionReveal: 200,
  stampSettle: 250,
  splitFlapFlip: 300,
  drawerSlide: 350,
  pageTransition: 300,
  shimmerLoop: 1200,
} as const;

export const mobileEasing = {
  // Apple / Linear standard deceleration curve with safe fallbacks for jest mocks
  default: typeof Easing?.bezier === 'function' ? Easing.bezier(0.16, 1, 0.3, 1) : ((t: number) => t),
  // Snappy spring curve
  spring: typeof Easing?.bezier === 'function' ? Easing.bezier(0.25, 0.1, 0.25, 1) : ((t: number) => t),
  // Sharp acceleration on exit
  exit: typeof Easing?.bezier === 'function' ? Easing.bezier(0.4, 0, 1, 1) : ((t: number) => t),
  // Linear for smooth shimmers and tickers
  linear: Easing?.linear ?? ((t: number) => t),
};

export const benchSpringConfigs = {
  // Snappy bottom sheet / drawer
  sheet: {
    damping: 20,
    mass: 0.8,
    stiffness: 250,
  },
  // Tactile touch target press release (scale 0.98)
  tap: {
    damping: 15,
    mass: 0.4,
    stiffness: 300,
  },
  // Grade stamp micro-settle with physical stamp resonance
  stamp: {
    damping: 12,
    mass: 0.6,
    stiffness: 180,
  },
  // Cart badge / live counter bounce
  badge: {
    damping: 10,
    mass: 0.3,
    stiffness: 400,
  },
  // Swipe to dismiss / carousel flick
  cardSwipe: {
    damping: 25,
    mass: 1.0,
    stiffness: 200,
  },
} as const;

export interface MotionOptions {
  duration?: number;
  delay?: number;
  easing?: (value: number) => number;
  useNativeDriver?: boolean;
}

/**
 * Clean fade-in animation
 */
export function animateFadeIn(
  value: Animated.Value,
  options?: MotionOptions
): Animated.CompositeAnimation {
  return Animated.timing(value, {
    toValue: 1,
    duration: options?.duration ?? mobileMotionDurations.reveal,
    delay: options?.delay ?? 0,
    easing: options?.easing ?? mobileEasing.default,
    useNativeDriver: options?.useNativeDriver ?? true,
  });
}

/**
 * Slide and fade entrance animation
 */
export function animateFadeUp(
  opacity: Animated.Value,
  translateY: Animated.Value,
  options?: MotionOptions & { fromY?: number }
): Animated.CompositeAnimation {
  const fromY = options?.fromY ?? 8;
  translateY.setValue(fromY);
  opacity.setValue(0);

  return Animated.parallel([
    Animated.timing(opacity, {
      toValue: 1,
      duration: options?.duration ?? mobileMotionDurations.sectionReveal,
      delay: options?.delay ?? 0,
      easing: options?.easing ?? mobileEasing.default,
      useNativeDriver: options?.useNativeDriver ?? true,
    }),
    Animated.timing(translateY, {
      toValue: 0,
      duration: options?.duration ?? mobileMotionDurations.sectionReveal,
      delay: options?.delay ?? 0,
      easing: options?.easing ?? mobileEasing.default,
      useNativeDriver: options?.useNativeDriver ?? true,
    }),
  ]);
}

/**
 * Button tactile press spring micro-interaction
 */
export function animatePressIn(scale: Animated.Value): Animated.CompositeAnimation {
  if (typeof Animated?.spring === 'function') {
    return Animated.spring(scale, {
      toValue: 0.98,
      damping: benchSpringConfigs.tap.damping,
      mass: benchSpringConfigs.tap.mass,
      stiffness: benchSpringConfigs.tap.stiffness,
      useNativeDriver: true,
    });
  }
  return Animated.timing(scale, { toValue: 0.98, duration: 100, useNativeDriver: true });
}

export function animatePressOut(scale: Animated.Value): Animated.CompositeAnimation {
  if (typeof Animated?.spring === 'function') {
    return Animated.spring(scale, {
      toValue: 1.0,
      damping: benchSpringConfigs.tap.damping,
      mass: benchSpringConfigs.tap.mass,
      stiffness: benchSpringConfigs.tap.stiffness,
      useNativeDriver: true,
    });
  }
  return Animated.timing(scale, { toValue: 1.0, duration: 100, useNativeDriver: true });
}

/**
 * Grade stamp imprint impact animation
 */
export function animateStampImprint(
  scale: Animated.Value,
  opacity: Animated.Value
): Animated.CompositeAnimation {
  scale.setValue(1.4);
  opacity.setValue(0);

  const opacityAnim = Animated.timing(opacity, {
    toValue: 1,
    duration: 100,
    useNativeDriver: true,
  });

  const scaleAnim =
    typeof Animated?.spring === 'function'
      ? Animated.spring(scale, {
          toValue: 1.0,
          damping: benchSpringConfigs.stamp.damping,
          mass: benchSpringConfigs.stamp.mass,
          stiffness: benchSpringConfigs.stamp.stiffness,
          useNativeDriver: true,
        })
      : Animated.timing(scale, { toValue: 1.0, duration: 150, useNativeDriver: true });

  return Animated.parallel([opacityAnim, scaleAnim]);
}

/**
 * Cart Badge Bounce micro-interaction on item count increment
 */
export function animateBadgeBounce(scale: Animated.Value): Animated.CompositeAnimation {
  scale.setValue(0.8);
  if (typeof Animated?.spring === 'function') {
    return Animated.spring(scale, {
      toValue: 1.0,
      damping: benchSpringConfigs.badge.damping,
      mass: benchSpringConfigs.badge.mass,
      stiffness: benchSpringConfigs.badge.stiffness,
      useNativeDriver: true,
    });
  }
  return Animated.timing(scale, { toValue: 1.0, duration: 150, useNativeDriver: true });
}

/**
 * Check if OS reduced motion is active
 */
export async function isReducedMotionActive(): Promise<boolean> {
  if (typeof AccessibilityInfo?.isReduceMotionEnabled === 'function') {
    return AccessibilityInfo.isReduceMotionEnabled();
  }
  return false;
}
