export interface CopyTradeBot {
  id: string;
  name: string;
  logoUrl: string;
  telegramUrl: string;
  brandColor: string;
}

export const COPY_TRADE_BOTS: Record<string, CopyTradeBot> = {
  superp: {
    id: 'superp',
    name: 'Superp',
    logoUrl: '/ads/superp.svg',
    telegramUrl: 'https://t.me/SuperpBot',
    brandColor: '#6366f1',
  },
  polygun: {
    id: 'polygun',
    name: 'Polygun',
    logoUrl: '/ads/polygun.jpg',
    telegramUrl: 'https://t.me/PolyGunSniperBot?start=ref_ethanur',
    brandColor: '#1e3a8a',
  },
  polycule: {
    id: 'polycule2',
    name: 'Polycule',
    logoUrl: '/ads/polycule.svg',
    telegramUrl: 'https://t.me/PolyculeBot',
    brandColor: '#ec4899',
  },
  schrodinger: {
    id: 'schrodinger',
    name: 'Schrodinger',
    logoUrl: '/ads/schrodinger.svg',
    telegramUrl: 'https://t.me/SchrodingerBot',
    brandColor: '#10b981',
  },
  lute: {
    id: 'lute',
    name: 'lute',
    logoUrl: '/ads/luteblack.svg',
    telegramUrl: 'https://lute.gg/@PAnalytics',
    brandColor: '#d1d5db',
  },
};

interface ProbabilityEntry {
  threshold: number;
  botId: string | null;
}

const PROBABILITY_TABLE: ProbabilityEntry[] = [
  // { threshold: 0.2, botId: 'superp' },
  { threshold: 0.0725, botId: 'polygun' },
  { threshold: 0.15, botId: 'lute' },
  // { threshold: 0.6, botId: 'polycule' },
  // { threshold: 0.8, botId: 'schrodinger' },
  { threshold: 1.0, botId: null },
];

export function selectBot(roll: number): CopyTradeBot | null {
  for (const entry of PROBABILITY_TABLE) {
    if (roll < entry.threshold) {
      return entry.botId ? COPY_TRADE_BOTS[entry.botId] : null;
    }
  }
  return null;
}
