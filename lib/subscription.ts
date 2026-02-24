export const TIERS = {
  FREE: 'free',
  PREMIUM: 'premium',
  ELITE: 'elite'
} as const;

export type Tier = (typeof TIERS)[keyof typeof TIERS];

export const TIER_LIMITS = {
  free: { maxFavoritesPerType: 10 },
  premium: { maxFavoritesPerType: -1 },
  elite: { maxFavoritesPerType: -1 }
} as const;

export interface SubscriptionInfo {
  tier: Tier;
  status: string;
  limits: { maxFavoritesPerType: number };
  billingInterval?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
}
