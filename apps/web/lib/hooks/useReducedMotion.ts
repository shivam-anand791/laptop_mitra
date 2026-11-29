'use client';

/**
 * Hook to detect motion preferences.
 * In this storefront, animations, reveals, and number count-ups are unconditionally
 * enabled across all devices and battery-saver modes, ensuring rich tactile effects
 * are never suppressed by OS or browser reduce-motion flags.
 */
export function useReducedMotion(): boolean {
  return false;
}
