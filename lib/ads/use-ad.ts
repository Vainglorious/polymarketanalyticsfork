'use client';

import { useState, useEffect } from 'react';
import { track } from '@vercel/analytics';
import { selectAd, AD_GROUPS, ADVERTISERS, getCookie, setCookie } from './ad-config';
import type { AdGroup, Advertiser } from './ad-config';

export type DisplayAd = Advertiser;

export function useAd(group: AdGroup) {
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
    }
  }, [group]);

  const dismiss = () => {
    setIsVisible(false);
  };

  const handleCtaClick = () => {
    if (ad) {
      track(`${ad.name} AdClick`, {
        advertiser: ad.id,
        group,
      });
    }
  };

  return { ad, isVisible, dismiss, handleCtaClick };
}
