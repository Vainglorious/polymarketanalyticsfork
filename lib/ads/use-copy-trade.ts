'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { track } from '@vercel/analytics';
import { selectBot, CopyTradeBot, COPY_TRADE_BOTS } from './copy-trade-config';
import React from 'react';

const CT_COOKIE = 'pm_ct';

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name: string, value: string, hours: number) {
  const expires = new Date(Date.now() + hours * 60 * 60 * 1000);
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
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
    const cached = getCookie(CT_COOKIE);

    if (cached !== null) {
      if (cached !== 'none') {
        const restored = COPY_TRADE_BOTS[cached];
        if (restored) {
          setBot(restored);
        }
      }
      return;
    }

    const roll = Math.random();
    const selected = selectBot(roll);
    const ttl = 3 + Math.random() * 3; // 3–6 hours

    setCookie(CT_COOKIE, selected ? selected.id : 'none', ttl);

    if (selected) {
      track(`${selected.name} CopyTradeImpression`, {
        bot: selected.name,
        source: 'copy-trade',
        trader: selected.id,
      });
      setBot(selected);
    }
  }, []);

  const handleCopyTradeClick = (traderId: string, source: string) => {
    if (bot) {
      track(`${bot.name} CopyTradeClick`, {
        bot: bot.name,
        source,
        trader: traderId,
      });
      window.open(bot.telegramUrl, '_blank');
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
