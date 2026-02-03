'use client';

import { useState, useEffect } from 'react';
import { track } from '@vercel/analytics';
import { selectAd, Advertiser } from './ad-config';


export function useAd(placement: 'banner' | 'popup') {
  const [ad, setAd] = useState<Advertiser | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const roll = Math.random();
    const selected = selectAd(roll);

    if (selected) {
      setAd(selected);
      setIsVisible(true);
      track('AdImpression', {
        advertiser: selected.id,
        placement,
      });
    }
  }, [placement]);

  const dismiss = () => {
    if (ad) {
      track('AdDismissed', {
        advertiser: ad.id,
        placement,
      });
    }
    setIsVisible(false);
  };

  const handleCtaClick = () => {
    if (ad) {
      track('AdClick', {
        advertiser: ad.id,
        placement,
      });
    }
  };

  return { ad, isVisible, dismiss, handleCtaClick };
}
