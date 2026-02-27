export const TIERS = {
  OG: 'og',
  LEGACY: 'legacy',
  CORE: 'core',
  FREE: 'free',
  PREMIUM: 'premium',
  ELITE: 'elite'
} as const;

export type Tier = (typeof TIERS)[keyof typeof TIERS];

export const TIER_LIMITS = {
  og: { maxFavoritesPerType: -1 },
  legacy: { maxFavoritesPerType: -1 },
  core: { maxFavoritesPerType: -1 },
  free: { maxFavoritesPerType: 7 },
  premium: { maxFavoritesPerType: -1 },
  elite: { maxFavoritesPerType: -1 }
} as const;

/** Date boundaries for Privy-based tier assignment (UTC) */
export const TIER_DATE_BOUNDARIES = {
  OG_BEFORE: new Date('2025-07-01T00:00:00Z'),
  LEGACY_BEFORE: new Date('2026-01-01T00:00:00Z'),
  CORE_BEFORE: new Date('2026-02-24T00:00:00Z')
} as const;

/** Determine tier from a Privy signup date */
export function getTierFromPrivyDate(createdAt: Date): Tier {
  if (createdAt < TIER_DATE_BOUNDARIES.OG_BEFORE) return 'og';
  if (createdAt < TIER_DATE_BOUNDARIES.LEGACY_BEFORE) return 'legacy';
  if (createdAt < TIER_DATE_BOUNDARIES.CORE_BEFORE) return 'core';
  return 'free';
}

export interface SubscriptionInfo {
  tier: Tier;
  status: string;
  limits: { maxFavoritesPerType: number };
  billingInterval?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
}
