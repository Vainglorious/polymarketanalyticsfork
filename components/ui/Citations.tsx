import { NewspaperIcon } from 'lucide-react';
import React from 'react';

export function Citations() {
  return (
    <div className="container py-4">
      <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-16">
        <div className="flex items-center gap-4">
          <span className="md:text-sm text-xs text-muted-foreground">
            Cited by:
          </span>
          <div className="flex items-center gap-6">
            <a
              href="https://www.wsj.com/finance/trump-odds-polymarket-election-betting-whale-3d94bed3"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground/80 hover:text-foreground transition-colors"
            >
              <img
                src="/WSJ_Logo.svg"
                className="md:h-5 h-4 w-auto"
                alt="Wall Street Journal"
              />
              <span className="sr-only">Wall Street Journal</span>
            </a>
            <a
              href="https://www.coindesk.com/markets/2024/11/06/polymarket-resolves-presidential-election-contract/"
              target="_blank"
              rel="noopener noreferrer"
              className="relative group"
            >
              <div className="absolute inset-0 bg-primary/10 blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
              <img
                src="/coindesk.png"
                className="md:h-5 h-4 w-auto relative text-foreground/80 group-hover:text-foreground transition-colors"
                alt="CoinDesk"
              />
              <span className="sr-only">CoinDesk</span>
            </a>
          </div>
        </div>

        <div className="h-4 w-px bg-border/5 hidden md:block" />

        <div className="flex flex-row items-center justify-center gap-6 w-full md:w-auto">
          <div className="flex items-center gap-4">
            <span className="md:text-sm text-xs text-muted-foreground">
              Powered by:
            </span>
            <a
              href="https://goldsky.com"
              target="_blank"
              rel="noopener noreferrer"
              className="relative group flex items-center gap-2"
            >
              <img
                src="https://goldsky.com/images/favicon.svg"
                className="md:h-5 h-4 w-auto"
                alt="Goldsky"
              />
              <p className="font-mono md:text-xl text-sm font-bold uppercase text-black">
                Goldsky
              </p>
            </a>
          </div>

          <div className="h-4 w-px bg-border/5 hidden md:block" />

          <div className="flex items-center gap-4">
            <span className="md:text-sm text-xs text-muted-foreground">
              Supported by:
            </span>
            <a
              href="https://polymarket.com"
              target="_blank"
              rel="noopener noreferrer"
              className="relative group flex items-center gap-2"
            >
              <div className="absolute inset-0 bg-primary/10 blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
              <img
                src="poly.png"
                className="md:h-8 h-6 w-auto"
                alt="polymarket"
              />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
