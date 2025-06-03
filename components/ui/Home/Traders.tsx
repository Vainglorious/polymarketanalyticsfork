'use client';

import { useState } from 'react';
import { BiggestWinners } from './BiggestWinners';
import { BiggestLosers } from './BiggestLosers';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function Traders() {
  const [activeTab, setActiveTab] = useState<'winners' | 'losers'>('winners');

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden h-[400px]">
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Trader Activity</h3>
      </div>
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('winners')}
          className={`flex-1 px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors
            ${
              activeTab === 'winners'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-off-black'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <TrendingUp
            className={`h-3.5 w-3.5 ${activeTab === 'winners' ? 'text-green-600' : 'text-gray-600'}`}
          />
          Biggest Wins
        </button>
        <button
          onClick={() => setActiveTab('losers')}
          className={`flex-1 px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors
            ${
              activeTab === 'losers'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-off-black'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <TrendingDown
            className={`h-3.5 w-3.5 ${activeTab === 'losers' ? 'text-red-600' : 'text-gray-600'}`}
          />
          Biggest Losses
        </button>
      </div>
      <div className="h-[calc(100%-95px)] overflow-hidden">
        {activeTab === 'winners' && <BiggestWinners />}
        {activeTab === 'losers' && <BiggestLosers />}
      </div>
    </div>
  );
}
