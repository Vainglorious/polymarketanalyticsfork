'use client';

import { useState } from 'react';
import { NewMarketsEvents } from './NewMarketsEvents';
import { EndingSoonEvents } from './EndingSoonEvents';
import { Sparkles, Clock } from 'lucide-react';

export function Markets() {
  const [activeTab, setActiveTab] = useState<'new' | 'ending'>('new');

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden h-[400px]">
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Market Activity</h3>
      </div>
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('new')}
          className={`flex-1 px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors
            ${
              activeTab === 'new'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-green-500'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <Sparkles
            className={`h-3.5 w-3.5 ${activeTab === 'new' ? 'text-green-600' : ''}`}
          />
          Recently Started
        </button>
        <button
          onClick={() => setActiveTab('ending')}
          className={`flex-1 px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors
            ${
              activeTab === 'ending'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-red-500'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <Clock
            className={`h-3.5 w-3.5 ${activeTab === 'ending' ? 'text-red-600' : ''}`}
          />
          Ending Soon
        </button>
      </div>
      <div className="h-[calc(100%-95px)] overflow-hidden">
        {activeTab === 'new' && <NewMarketsEvents />}
        {activeTab === 'ending' && <EndingSoonEvents />}
      </div>
    </div>
  );
}
