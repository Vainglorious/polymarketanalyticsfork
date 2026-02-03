'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { track } from '@vercel/analytics';
import { selectAd, AD_GROUPS, ADVERTISERS, getCookie, setCookie } from './ad-config';
import type { Advertiser } from './ad-config';
import React from 'react';

export interface CopyTradeBot {
  id: string;
  name: string;
  logoUrl: string;
  brandColor: string;
  url: string;
}

function resolve(adv: Advertiser): CopyTradeBot {
  return {
    id: adv.botId ?? adv.id,
    name: adv.botName ?? adv.name,
    logoUrl: adv.botLogoUrl ?? adv.logoUrl,
    brandColor: adv.botBrandColor ?? adv.brandColor,
    url: adv.botUrl,
  };
}

interface CopyTradeContextValue {
  bot: CopyTradeBot | null;
  handleCopyTradeClick: (traderId: string, source: string) => void;
}

const CopyTradeContext = createContext<CopyTradeContextValue>({
  bot: null,
  handleCopyTradeClick: () => {},
});

export function CopyTradeProvider({ children }: { children: ReactNode }) {
  const [bot, setBot] = useState<CopyTradeBot | null>(null);

  useEffect(() => {
    const config = AD_GROUPS.sticky;

    // Cookie restore
    if (config.cookieName) {
      const cached = getCookie(config.cookieName);
      if (cached !== null) {
        if (cached !== 'none') {
          const adv = ADVERTISERS[cached];
          if (adv) {
            setBot(resolve(adv));
          }
        }
        return;
      }
    }

    // Fresh roll
    const roll = Math.random();
    const selected = selectAd('sticky', roll);

    // Persist to cookie
    if (config.cookieName && config.cookieTtlRange) {
      const [min, max] = config.cookieTtlRange;
      const ttl = min + Math.random() * (max - min);
      setCookie(config.cookieName, selected ? selected.id : 'none', ttl);
    }

    if (selected) {
      const resolved = resolve(selected);
      track(`${resolved.name} CopyTradeImpression`, {
        bot: resolved.name,
        source: 'copy-trade',
        trader: resolved.id,
      });
      setBot(resolved);
    }
  }, []);

  const handleCopyTradeClick = (traderId: string, source: string) => {
    if (bot) {
      track(`${bot.name} CopyTradeClick`, {
        bot: bot.name,
        source,
        trader: traderId,
      });
      window.open(bot.url, '_blank');
    }
  };

  return React.createElement(
    CopyTradeContext.Provider,
    { value: { bot, handleCopyTradeClick } },
    children
  );
}

export function useCopyTrade() {
  return useContext(CopyTradeContext);
}
