'use client';

import Link from 'next/link';
import { UserCircle, ExternalLink, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePolymarketData } from '@/context/DataContext';
import { useState } from 'react';

const formatCurrency = (amount: number) => {
  return `$${Math.abs(amount).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

const formatDateToLocal = (dateString?: string | null) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return '';
  }
};

const truncateString = (str: string | null, num: number) => {
  if (!str) return 'Unnamed Trader';
  if (str.length <= num) {
    return str;
  }
  return str.slice(0, num) + '...';
};

export function BiggestWinners() {
  const [selectedPeriod, setSelectedPeriod] = useState('1D');
  const { traderPerformanceHighlightsQuery } = usePolymarketData();
  const {
    data: highlights = [],
    isLoading,
    isError,
    error
  } = traderPerformanceHighlightsQuery('Wins', selectedPeriod, true);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemAnimation = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  const renderFilterButtons = () => (
    <div className="px-3 py-2 pb-1 flex items-center space-x-2">
      {['1D', '1W', '1M'].map((period) => (
        <button
          key={period}
          onClick={() => setSelectedPeriod(period)}
          className={`px-2.5 py-0.5 text-xs font-medium rounded-md transition-colors
            ${
              selectedPeriod === period
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
        >
          {period}
        </button>
      ))}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {renderFilterButtons()}
        <div className="p-3 flex-grow">
          <div className="space-y-2 animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-gray-100 p-2.5 rounded-lg border border-gray-200"
              >
                <div className="flex justify-between mb-2">
                  <div className="flex items-center">
                    <div className="h-5 w-5 rounded-full bg-gray-200 mr-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                  </div>
                  <div className="h-6 bg-emerald-500/30 rounded w-16"></div>
                </div>
                <div className="h-3 bg-gray-200 rounded w-full mt-2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {renderFilterButtons()}
        <div className="p-3 flex-grow flex items-center justify-center">
          <p className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded-lg border border-red-200">
            Error: {error ? (error as Error).message : 'Failed to load data'}
          </p>
        </div>
      </div>
    );
  }

  if (!highlights || highlights.length === 0) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {renderFilterButtons()}
        <div className="p-3 flex-grow flex items-center justify-center">
          <p className="text-gray-700 text-sm bg-gray-100 px-4 py-2 rounded-lg">
            No big wins found for {selectedPeriod}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {renderFilterButtons()}
      <div className="p-2 flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent pb-2">
        <motion.div
          className="space-y-1.5"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <AnimatePresence>
            {highlights.map((item) => (
              <motion.div
                key={item.trader_id + '-' + item.event_id}
                variants={itemAnimation}
                className="bg-gray-100 p-2 rounded-lg border border-gray-200 hover:bg-gray-150 transition-colors hover:shadow-sm group"
                whileHover={{ scale: 1.02 }}
                layout
              >
                <div className="flex items-center justify-between mb-1">
                  <Link
                    href={`/traders/${item.trader_id}`}
                    className="flex items-center overflow-hidden group/trader"
                    prefetch={false}
                  >
                    <div className="bg-emerald-100 p-0.5 rounded-full mr-1.5 group-hover/trader:bg-emerald-500/20 transition-colors">
                      <UserCircle className="h-3 w-3 text-emerald-400 group-hover/trader:text-emerald-700 transition-colors" />
                    </div>
                    <span
                      className="text-xs font-medium text-gray-800 truncate transition-colors"
                      title={item.trader_name || 'Unnamed Trader'}
                    >
                      {truncateString(item.trader_name, 12)}
                    </span>
                  </Link>
                  <span className="text-xs font-semibold text-emerald-400 bg-emerald-100 px-1.5 py-0.5 rounded">
                    {formatCurrency(item.overall_gain)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <Link
                    href={`/markets/${item.event_id}`}
                    className="flex items-center group/market flex-1 mr-2 overflow-hidden"
                    prefetch={false}
                  >
                    {item.icon ? (
                      <img
                        src={item.icon}
                        alt=""
                        className="w-3.5 h-3.5 rounded-full mr-1.5 flex-shrink-0 object-cover border border-gray-300"
                      />
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full mr-1.5 flex-shrink-0 bg-gray-200 flex items-center justify-center">
                        <span className="text-[7px] text-gray-600">icon</span>
                      </div>
                    )}
                    <span
                      className="text-xs text-gray-700 truncate leading-snug transition-colors"
                      title={item.event_title}
                    >
                      {item.event_title}
                    </span>
                    <ExternalLink className="h-2.5 w-2.5 ml-1 text-gray-600 flex-shrink-0 opacity-0 group-hover/market:opacity-100 transition-opacity" />
                  </Link>
                  {item.closeddate && (
                    <div className="flex items-center bg-gray-100 px-1.5 py-0.5 rounded text-xs">
                      <Calendar className="h-2.5 w-2.5 mr-1 text-gray-600" />
                      <span className="text-gray-700">
                        {formatDateToLocal(item.closeddate)}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
