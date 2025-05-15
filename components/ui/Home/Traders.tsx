'use client';

import { useState } from 'react';
import { BiggestWinners } from './BiggestWinners';
import { BiggestLosers } from './BiggestLosers';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function Traders() {
  const [activeTab, setActiveTab] = useState<'winners' | 'losers'>('winners');

  const cardHeight = 'h-[480px]'; // Increased height to accommodate tab headers

  return (
    <div
      className={`bg-gradient-to-b from-blue-700/80 via-blue-800/90 to-blue-900/95 backdrop-blur-md text-white rounded-xl shadow-xl border border-blue-300/20 flex flex-col h-full overflow-hidden ${cardHeight}`}
    >
      <div className="pt-3 pb-2 px-4">
        <h2 className="text-2xl sm:text-3xl font-display text-white drop-shadow-lg text-center tracking-tight">
          Traders
        </h2>
        <div className="mx-auto mt-2 mb-1 h-1 w-16 rounded-full bg-gradient-to-r from-emerald-400 via-blue-300 to-blue-400 opacity-80"></div>
      </div>
      <div className="flex border-b border-blue-800/50">
        <button
          onClick={() => setActiveTab('winners')}
          className={`flex-1 px-3 py-3 text-sm font-semibold flex items-center justify-center transition-colors
            ${
              activeTab === 'winners'
                ? 'bg-blue-800 text-white border-b-2 border-emerald-400'
                : 'text-white/70 hover:bg-blue-800/50 hover:text-white'
            }`}
        >
          <div className="bg-emerald-500/20 p-1 rounded-full mr-2">
            <TrendingUp className="text-emerald-400 h-4 w-4" />
          </div>
          Biggest Wins
        </button>
        <button
          onClick={() => setActiveTab('losers')}
          className={`flex-1 px-3 py-3 text-sm font-semibold flex items-center justify-center transition-colors
            ${
              activeTab === 'losers'
                ? 'bg-blue-800 text-white border-b-2 border-red-400'
                : 'text-white/70 hover:bg-blue-800/50 hover:text-white'
            }`}
        >
          <div className="bg-red-500/20 p-1 rounded-full mr-2">
            <TrendingDown className="text-red-400 h-4 w-4" />
          </div>
          Biggest Losses
        </button>
      </div>
      <div className="flex-grow overflow-hidden">
        {activeTab === 'winners' && <BiggestWinners />}
        {activeTab === 'losers' && <BiggestLosers />}
      </div>
    </div>
  );
}
