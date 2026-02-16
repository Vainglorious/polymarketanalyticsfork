'use client';

import { useState, useEffect, useMemo } from 'react';
import { track } from '@vercel/analytics';
import { selectAd, AD_GROUPS, ADVERTISERS, getCookie, setCookie } from './ad-config';
import type { AdGroup, Advertiser } from './ad-config';

export type DisplayAd = Advertiser;

export type AdPlacement = 'Banner' | 'Modal' | 'TradersPage' | 'TraderPage';

export interface AdBot {
  id: string;
  name: string;
  logoUrl: string;
  brandColor: string;
  url: string;
}

function resolveBot(adv: Advertiser): AdBot {
  return {
    id: adv.botId ?? adv.id,
    name: adv.botName ?? adv.name,
    logoUrl: adv.botLogoUrl ?? adv.logoUrl,
    brandColor: adv.botBrandColor ?? adv.brandColor,
    url: adv.botUrl,
  };
}

export function useAd(group: AdGroup, placement: AdPlacement) {
  const [ad, setAd] = useState<DisplayAd | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const config = AD_GROUPS[group];

    // Cookie restore
    if (config.cookieName) {
      const cached = getCookie(config.cookieName);
      if (cached !== null) {
        if (cached !== 'none') {
          const adv = ADVERTISERS[cached];
          if (adv) {
            setAd(adv);
            setIsVisible(true);
          }
        }
        return;
      }
    }

    // Fresh roll
    const roll = Math.random();
    const selected = selectAd(group, roll);

    // Persist to cookie
    if (config.cookieName && config.cookieTtlRange) {
      const [min, max] = config.cookieTtlRange;
      const ttl = min + Math.random() * (max - min);
      setCookie(config.cookieName, selected ? selected.id : 'none', ttl);
    }

    if (selected) {
      setAd(selected);
      setIsVisible(true);
      track(`${selected.name} ${placement} AdImpression`, {
        advertiser: selected.id,
        group,
        placement,
      });
    }
  }, [group]);

  const bot = useMemo(() => (ad ? resolveBot(ad) : null), [ad]);

  const dismiss = () => {
    setIsVisible(false);
  };

  const handleCtaClick = () => {
    if (ad) {
      track(`${ad.name} ${placement} AdClick`, {
        advertiser: ad.id,
        group,
      });
    }
  };

  const handleBotClick = (traderId: string, source: string) => {
    if (bot) {
      track(`${bot.name} ${placement} BotClick`, {
        bot: bot.name,
        source,
        trader: traderId,
      });
      const url = bot.url.replace('{traderId}', traderId);
      window.open(url, '_blank');
    }
  };

  return { ad, bot, isVisible, dismiss, handleCtaClick, handleBotClick };
}
