'use client';

import { useState, useEffect } from 'react';
import { track } from '@vercel/analytics';
import { selectAd, Advertiser, ADVERTISERS } from './ad-config';

const AD_COOKIE = 'pm_ad';

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name: string, value: string, hours: number) {
  const expires = new Date(Date.now() + hours * 60 * 60 * 1000);
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
}

export function useAd(placement: 'banner' | 'popup') {
  const [ad, setAd] = useState<Advertiser | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const cached = getCookie(AD_COOKIE);

    if (cached !== null) {
      if (cached !== 'none') {
        const advertiser = ADVERTISERS[cached];
        if (advertiser) {
          setAd(advertiser);
          setIsVisible(true);
        }
      }
      return;
    }

    const roll = Math.random();
    const selected = selectAd(roll);
    const ttl = 3 + Math.random() * 3; // 3–6 hours

    setCookie(AD_COOKIE, selected ? selected.id : 'none', ttl);

    if (selected) {
      setAd(selected);
      setIsVisible(true);
      track(`${selected.name} AdImpression`, {
        advertiser: selected.id,
        placement,
      });
    }
  }, [placement]);

  const dismiss = () => {
    if (ad) {
      track(`${ad.name} AdDismissed`, {
        advertiser: ad.id,
        placement,
      });
    }
    setIsVisible(false);
  };

  const handleCtaClick = () => {
    if (ad) {
      track(`${ad.name} AdClick`, {
        advertiser: ad.id,
        placement,
      });
    }
  };

  return { ad, isVisible, dismiss, handleCtaClick };
}
