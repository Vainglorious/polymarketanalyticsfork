'use client';

import { useState } from 'react';
import { NewMarketsEvents } from './NewMarketsEvents';
import { EndingSoonEvents } from './EndingSoonEvents';
import { Sparkles, CalendarClock } from 'lucide-react';

export function Markets() {
  const [activeTab, setActiveTab] = useState<'new' | 'ending'>('new');

  const cardHeight = 'h-[480px]'; // Increased height to accommodate tab headers

  return (
    <div
      className={`bg-gradient-to-b from-blue-700/80 via-blue-800/90 to-blue-900/95 backdrop-blur-md text-white rounded-xl shadow-xl border border-blue-300/20 flex flex-col h-full overflow-hidden ${cardHeight}`}
    >
      <div className="pt-3 pb-2 px-4">
        <h2 className="text-2xl sm:text-3xl font-display text-white drop-shadow-lg text-center tracking-tight">
          Markets
        </h2>
        <div className="mx-auto mt-2 mb-1 h-1 w-16 rounded-full bg-gradient-to-r from-purple-400 via-blue-300 to-blue-400 opacity-80"></div>
      </div>
      <div className="flex border-b border-blue-800/50">
        <button
          onClick={() => setActiveTab('new')}
          className={`flex-1 px-3 py-3 text-sm font-semibold flex items-center justify-center transition-colors
            ${
              activeTab === 'new'
                ? 'bg-blue-800 text-white border-b-2 border-purple-400'
                : 'text-white/70 hover:bg-blue-800/50 hover:text-white'
            }`}
        >
          <div className="bg-purple-500/20 p-1 rounded-full mr-2">
            <Sparkles className="text-purple-400 h-4 w-4" />
          </div>
          Recently Started
        </button>
        <button
          onClick={() => setActiveTab('ending')}
          className={`flex-1 px-3 py-3 text-sm font-semibold flex items-center justify-center transition-colors
            ${
              activeTab === 'ending'
                ? 'bg-blue-800 text-white border-b-2 border-amber-400'
                : 'text-white/70 hover:bg-blue-800/50 hover:text-white'
            }`}
        >
          <div className="bg-amber-500/20 p-1 rounded-full mr-2">
            <CalendarClock className="text-amber-400 h-4 w-4" />
          </div>
          Ending Soon
        </button>
      </div>
      <div className="flex-grow overflow-hidden">
        {activeTab === 'new' && <NewMarketsEvents />}
        {activeTab === 'ending' && <EndingSoonEvents />}
      </div>
    </div>
  );
}
