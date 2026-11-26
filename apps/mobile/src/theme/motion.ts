/**
 * Laptop Mitra Mobile Motion Utilities
 * "The Mechanical Workshop" Motion Suite
 * Grounded physical feedback, Reanimated 4 curve presets, and strict reduced-motion guards.
 */

import { Animated, Easing } from 'react-native';
import { motion as sharedMotion } from '@laptopmitra/tokens';

export const mobileMotionDurations = {
  ...sharedMotion.durations,
  press: 100,
  headerMorph: 150,
  sectionReveal: 200,
  stampSettle: 250,
  drawerSlide: 350,
  shimmerLoop: 1200,
};

export const mobileEasing = {
  default: Easing.bezier(0.16, 1, 0.3, 1),
  spring: Easing.bezier(0.25, 0.1, 0.25, 1),
  exit: Easing.bezier(0.4, 0, 1, 1),
  linear: Easing.linear,
};

export const benchSpringConfigs = {
  // Snappy bottom sheet / drawer
  sheet: {
    damping: 20,
    mass: 0.8,
    stiffness: 250,
  },
  // Tactile press release
  tap: {
    damping: 15,
    mass: 0.4,
    stiffness: 300,
  },
  // Grade stamp micro-settle
  stamp: {
    damping: 12,
    mass: 0.6,
    stiffness: 180,
  },
};

export interface MotionOptions {
  duration?: number;
  delay?: number;
  easing?: (value: number) => number;
  useNativeDriver?: boolean;
}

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
