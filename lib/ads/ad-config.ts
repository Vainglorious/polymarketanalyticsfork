// Ad config — single source of truth

export type AdGroup = 'volatile' | 'sticky';

export interface AdGroupConfig {
  cookieName?: string;
  cookieTtlRange?: [number, number]; // [min, max] hours
  probability: { threshold: number; advertiserId: string | null }[];
}

export const AD_GROUPS: Record<AdGroup, AdGroupConfig> = {
  volatile: {
    probability: [
      { threshold: 0.0725, advertiserId: 'polygun' },
      { threshold: 0.15, advertiserId: 'lute' },
      { threshold: 0.3, advertiserId: 'informationmarket' },
      // { threshold: 0.4, advertiserId: 'polycule' },
      // { threshold: 0.6, advertiserId: 'schrodinger' },
      { threshold: 1, advertiserId: null },
    ],
  },
  sticky: {
    cookieName: 'pm_sticky',
    cookieTtlRange: [3, 6],
    probability: [
      { threshold: 0.0725, advertiserId: 'polygun' },
      { threshold: 0.15, advertiserId: 'lute' },
      { threshold: 0.3, advertiserId: 'polybot' },
      // { threshold: 0.4, advertiserId: 'polycule' },
      // { threshold: 0.6, advertiserId: 'schrodinger' },
      { threshold: 1, advertiserId: null },
    ],
  },
};

export interface Advertiser {
  id: string;
  name: string;
  logoUrl: string;
  brandColor: string;
  tagline: string;
  description: string;
  bulletPoints: string[];
  ctaText: string;
  ctaUrl: string;
  botUrl: string;
  botId?: string;
  botName?: string;
  botLogoUrl?: string;
  botBrandColor?: string;
}

export const ADVERTISERS: Record<string, Advertiser> = {
  superp: {
    id: 'superp',
    name: 'Superp',
    logoUrl: '/ads/superp.svg',
    brandColor: '#6366f1',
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
    botUrl: 'https://t.me/SuperpBot',
  },
  polygun: {
    id: 'polygun',
    name: 'Polygun',
    logoUrl: '/ads/polygun.jpg',
    brandColor: '#1e3a8a',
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
    botUrl: 'https://t.me/PolyGunSniperBot?start=ref_ethanur',
  },
  polycule: {
    id: 'polycule',
    name: 'Polycule',
    logoUrl: '/ads/polycule.svg',
    brandColor: '#ec4899',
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
    botUrl: 'https://t.me/PolyculeBot',
    botId: 'polycule2',
  },
  schrodinger: {
    id: 'schrodinger',
    name: 'Schrodinger',
    logoUrl: '/ads/schrodinger.svg',
    brandColor: '#10b981',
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
    botUrl: 'https://t.me/SchrodingerBot',
  },
  polybot: {
    id: 'polybot',
    name: 'PolyBot',
    logoUrl: '/ads/polybot.jpg',
    brandColor: '#4a7dff',
    tagline: 'The Fastest Way to Trade on Polymarket',
    description:
      'Trade prediction markets directly from Telegram with your own Safe wallet. Deposit from multiple chains, execute trades instantly, and copy top traders.',
    bulletPoints: [
      'Trade directly within Telegram',
      'Copy top traders automatically',
      'Multi-chain deposits, zero gas fees',
      'Fully self-custodial Safe wallet',
    ],
    ctaText: 'Trade Now',
    ctaUrl: 'https://tracker.polybot.trading/t/IgJHZbx51I',
    botUrl: 'https://tracker.polybot.trading/t/IgJHZbx51I',
  },
  informationmarket: {
    id: 'informationmarket',
    name: 'InformationMarket',
    logoUrl: '/ads/informationmarket.jpg',
    brandColor: '#0a3cdb',
    tagline: 'Copy Trade Top Wallets from Polymarket',
    description:
      'InformationMarket is a Telegram bot for copying carefully selected top traders with ultra-fast execution.',
    bulletPoints: [
      'Hand-picked top performing wallets',
      'Ultra-fast, low-latency execution',
      '$0 gas fees',
      'Fully self-custodial',
    ],
    ctaText: 'Trade Now',
    ctaUrl: 'http://t.me/informationmarket_bot',
    botUrl: 'http://t.me/informationmarket_bot',
  },
  lute: {
    id: 'lute',
    name: 'Lute',
    logoUrl: '/ads/lutegreen.svg',
    brandColor: '#03ffb7',
    tagline: 'Social Trading for Everyone',
    description: 'Trade smarter by social trading.',
    bulletPoints: [
      'Copy top traders',
      'Real-time trade execution',
      'Supportive trading community',
    ],
    ctaText: 'Trade Now',
    ctaUrl: 'https://lute.gg/@PAnalytics',
    botUrl: 'https://lute.gg/@PAnalytics',
    botName: 'lute',
    botLogoUrl: '/ads/luteblack.svg',
    botBrandColor: '#d1d5db',
  },
};

export function selectAd(group: AdGroup, roll: number): Advertiser | null {
  const config = AD_GROUPS[group];
  for (const entry of config.probability) {
    if (roll < entry.threshold) {
      if (!entry.advertiserId) return null;
      return ADVERTISERS[entry.advertiserId] ?? null;
    }
  }
  return null;
}

export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function setCookie(name: string, value: string, hours: number) {
  const expires = new Date(Date.now() + hours * 60 * 60 * 1000);
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
}
