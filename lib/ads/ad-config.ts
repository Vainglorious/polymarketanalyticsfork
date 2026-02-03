export interface Advertiser {
  id: string;
  name: string;
  logoUrl: string;
  tagline: string;
  description: string;
  bulletPoints: string[];
  ctaText: string;
  ctaUrl: string;
  brandColor: string;
}

export const ADVERTISERS: Record<string, Advertiser> = {
  superp: {
    id: 'superp',
    name: 'Superp',
    logoUrl: '/ads/superp.svg',
    tagline: 'Supercharged Prediction Markets',
    description:
      'Trade smarter with advanced analytics, real-time signals, and AI-powered insights on every market.',
    bulletPoints: [
      'AI-powered market signals',
      'Real-time portfolio tracking',
      'Advanced order types',
      'Zero trading fees for new users',
    ],
    ctaText: 'Trade Now',
    ctaUrl: 'https://www.superp.xyz/en',
    brandColor: '#6366f1',
  },
  polygun: {
    id: 'polygun',
    name: 'Polygun',
    logoUrl: '/ads/polygun.jpg',
    tagline: 'Copy Trade Top Wallets on Telegram',
    description:
      'Trade smarter by automatically copying real trades from the best Polymarket wallets, directly inside Telegram.',
    bulletPoints: [
      'Copy top-performing wallets',
      'Real-time trade execution',
      'Auto-portfolio tracking',
      'Supportive prediction community',
    ],
    ctaText: 'Trade Now',
    ctaUrl: 'https://t.me/PolyGunSniperBot?start=ref_ethanur',
    brandColor: '#1e3a8a',
  },
  polycule: {
    id: 'polycule',
    name: 'Polycule',
    logoUrl: '/ads/polycule.svg',
    tagline: 'Connected Market Intelligence',
    description:
      'Discover hidden correlations across prediction markets and trade on insights others miss.',
    bulletPoints: [
      'Cross-market correlation maps',
      'Social sentiment analysis',
      'Whale wallet tracking',
      'Custom alert pipelines',
    ],
    ctaText: 'Trade Now',
    ctaUrl: 'https://polycule.com',
    brandColor: '#ec4899',
  },
  schrodinger: {
    id: 'schrodinger',
    name: 'Schrodinger',
    logoUrl: '/ads/schrodinger.svg',
    tagline: 'Quantum Edge Trading',
    description:
      'State-of-the-art probabilistic models that give you an edge before the market moves.',
    bulletPoints: [
      'Probabilistic outcome models',
      'Monte Carlo simulations',
      'Backtested strategies',
      'Institutional-grade analytics',
    ],
    ctaText: 'Trade Now',
    ctaUrl: 'https://schrodinger.bet/',
    brandColor: '#10b981',
  },
  lute: {
    id: 'lute',
    name: 'Lute',
    logoUrl: '/ads/lutegreen.svg',
    tagline: 'Social Trading for Everyone',
    description: 'Trade smarter by social trading.',
    bulletPoints: [
      'Copy top traders',
      'Real-time trade execution',
      'Supportive trading community',
    ],
    ctaText: 'Trade Now',
    ctaUrl: 'https://lute.gg/@PAnalytics',
    brandColor: '#03ffb7', 
  },
};

interface ProbabilityEntry {
  threshold: number;
  advertiserId: string | null;
}

export const AD_PROBABILITY_TABLE: ProbabilityEntry[] = [
  { threshold: 0.0725, advertiserId: 'polygun' },
  { threshold: 0.15, advertiserId: 'lute' },
  // { threshold: 0.4, advertiserId: 'polygun' },
  // { threshold: 0.6, advertiserId: 'polycule' },
  // { threshold: 0.8, advertiserId: 'schrodinger' },
  { threshold: 1, advertiserId: null },
];

export function selectAd(roll: number): Advertiser | null {
  for (const entry of AD_PROBABILITY_TABLE) {
    if (roll < entry.threshold) {
      return entry.advertiserId ? ADVERTISERS[entry.advertiserId] : null;
    }
  }
  return null;
}
