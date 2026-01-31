'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { track } from '@vercel/analytics';
import { selectBot, CopyTradeBot } from './copy-trade-config';
import React from 'react';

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
    const roll = Math.random();
    const selected = selectBot(roll);
    if (selected) {
      setBot(selected);
    }
  }, []);

  const handleCopyTradeClick = (traderId: string, source: string) => {
    if (bot) {
      track(bot.name, {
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
