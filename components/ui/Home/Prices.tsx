'use client';

import { useState } from 'react';
import { PriceGainers } from './PriceGainers';
import { PriceLosers } from './PriceLosers';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function Prices() {
  const [activeTab, setActiveTab] = useState<'gainers' | 'losers'>('gainers');

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Prices</h3>
      </div>
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('gainers')}
          className={`flex-1 px-4 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors
            ${
              activeTab === 'gainers'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-blue-500'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <TrendingUp className="h-4 w-4 text-green-600" />
          Top % Gainers
        </button>
        <button
          onClick={() => setActiveTab('losers')}
          className={`flex-1 px-4 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors
            ${
              activeTab === 'losers'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-blue-500'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <TrendingDown className="h-4 w-4 text-red-600" />
          Top % Losers
        </button>
      </div>
      <div className="h-[400px] overflow-hidden">
        {activeTab === 'gainers' && <PriceGainers />}
        {activeTab === 'losers' && <PriceLosers />}
      </div>
    </div>
  );
}
