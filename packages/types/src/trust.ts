/**
 * Canonical Certified Bench trust defaults shared across mobile and web.
 * Note: benchCheckCount (50) and warrantyMonths (6) are baseline defaults
 * pending final owner confirmation.
 */
export const CERTIFIED_BENCH_TRUST = {
  benchCheckCount: 50,
  warrantyMonths: 6,
  returnWindowDays: 7,
} as const;

export type CertifiedBenchTrustConfig = typeof CERTIFIED_BENCH_TRUST;
