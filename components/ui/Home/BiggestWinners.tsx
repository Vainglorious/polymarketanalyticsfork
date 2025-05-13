'use client';

import Link from 'next/link';
import { TrendingUp, UserCircle, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePolymarketData } from '@/context/DataContext';

const formatCurrency = (amount: number) => {
  return `$${Math.abs(amount).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

const truncateString = (str: string | null, num: number) => {
  if (!str) return 'Unnamed Trader';
  if (str.length <= num) {
    return str;
  }
  return str.slice(0, num) + '...';
};

export function BiggestWinners() {
  const { traderPerformanceHighlightsQuery } = usePolymarketData();
  const {
    data: highlights = [],
    isLoading,
    isError,
    error
  } = traderPerformanceHighlightsQuery('Big Wins', true);

  // Animation variants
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

  // Card height for consistency
  const cardHeight = 'h-[420px]';

  if (isLoading) {
    return (
      <div
        className={`${cardHeight} bg-blue-900 text-white rounded-xl shadow-lg border border-blue-800/50 flex flex-col h-full overflow-hidden`}
      >
        <div className="bg-blue-900 px-3 py-2 border-b border-blue-800/50">
          <h2 className="text-base font-semibold flex items-center">
            <div className="bg-emerald-500/20 p-1 rounded-full mr-2">
              <TrendingUp className="text-emerald-400 h-4 w-4" />
            </div>
            Biggest Wins
          </h2>
        </div>
        <div className="p-3 flex-grow">
          <div className="space-y-2 animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-white/10 p-3 rounded-lg border border-white/10"
              >
                <div className="flex justify-between mb-2">
                  <div className="flex items-center">
                    <div className="h-5 w-5 rounded-full bg-white/20 mr-2"></div>
                    <div className="h-4 bg-white/20 rounded w-20"></div>
                  </div>
                  <div className="h-6 bg-emerald-500/30 rounded w-16"></div>
                </div>
                <div className="h-3 bg-white/20 rounded w-full mt-2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className={`${cardHeight} bg-blue-900 text-white rounded-xl shadow-lg border border-blue-800/50 flex flex-col h-full overflow-hidden`}
      >
        <div className="bg-blue-900 px-3 py-2 border-b border-blue-800/50">
          <h2 className="text-base font-semibold flex items-center">
            <div className="bg-emerald-500/20 p-1 rounded-full mr-2">
              <TrendingUp className="text-emerald-400 h-4 w-4" />
            </div>
            Biggest Wins
          </h2>
        </div>
        <div className="p-3 flex-grow flex items-center justify-center">
          <p className="text-red-300 text-sm bg-red-500/10 px-4 py-2 rounded-lg border border-red-500/20">
            Error:{' '}
            {error instanceof Error ? error.message : 'Failed to load data'}
          </p>
        </div>
      </div>
    );
  }

  if (!highlights || highlights.length === 0) {
    return (
      <div
        className={`${cardHeight} bg-blue-900 text-white rounded-xl shadow-lg border border-blue-800/50 flex flex-col h-full overflow-hidden`}
      >
        <div className="bg-blue-900 px-3 py-2 border-b border-blue-800/50">
          <h2 className="text-base font-semibold flex items-center">
            <div className="bg-emerald-500/20 p-1 rounded-full mr-2">
              <TrendingUp className="text-emerald-400 h-4 w-4" />
            </div>
            Biggest Wins
          </h2>
        </div>
        <div className="p-3 flex-grow flex items-center justify-center">
          <p className="text-white/80 text-sm bg-white/10 px-4 py-2 rounded-lg">
            No recent big wins found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${cardHeight} bg-blue-900 text-white rounded-xl shadow-lg border border-blue-800/50 flex flex-col h-full overflow-hidden pb-3`}
    >
      <div className="bg-blue-900 px-3 py-2 border-b border-blue-800/50">
        <h2 className="text-base font-semibold flex items-center">
          <div className="bg-emerald-500/20 p-1 rounded-full mr-2">
            <TrendingUp className="text-emerald-400 h-4 w-4" />
          </div>
          Top 10 Recent Wins
        </h2>
        <p className="text-xs text-white/70 mt-0.5 pl-7">
          Largest +PnL for events closed in past 24 hrs
        </p>
      </div>
      <div className="p-3 flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
        <motion.div
          className="space-y-2"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <AnimatePresence>
            {highlights.map((item) => (
              <motion.div
                key={item.rank}
                variants={itemAnimation}
                className="bg-white/10 p-3 rounded-lg border border-white/10 hover:bg-white/15 transition-colors hover:shadow-sm group"
                whileHover={{ scale: 1.02 }}
                layout
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Link
                    href={`/traders/${item.trader_id}`}
                    className="flex items-center overflow-hidden group/trader"
                  >
                    <div className="bg-emerald-500/10 p-1 rounded-full mr-1.5 group-hover/trader:bg-emerald-500/20 transition-colors">
                      <UserCircle className="h-3.5 w-3.5 text-emerald-400 group-hover/trader:text-emerald-300 transition-colors" />
                    </div>
                    <span
                      className="text-sm font-medium text-white/90 group-hover/trader:text-white truncate transition-colors"
                      title={item.trader_name || 'Unnamed Trader'}
                    >
                      {truncateString(item.trader_name, 12)}
                    </span>
                  </Link>
                  <span className="text-sm font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                    {formatCurrency(item.overall_gain)}
                  </span>
                </div>
                <Link
                  href={`/markets/${item.event_id}`}
                  className="flex items-center group/market mt-1.5"
                >
                  {item.icon ? (
                    <img
                      src={item.icon}
                      alt=""
                      className="w-4 h-4 rounded-full mr-1.5 flex-shrink-0 object-cover border border-white/20"
                    />
                  ) : (
                    <div className="w-4 h-4 rounded-full mr-1.5 flex-shrink-0 bg-white/20 flex items-center justify-center">
                      <span className="text-[8px] text-white/70">icon</span>
                    </div>
                  )}
                  <span
                    className="text-xs text-white/80 group-hover/market:text-white truncate leading-snug transition-colors"
                    title={item.event_title}
                  >
                    {item.event_title}
                  </span>
                  <ExternalLink className="h-3 w-3 ml-1 text-white/70 group-hover/market:text-white flex-shrink-0 opacity-0 group-hover/market:opacity-100 transition-opacity" />
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
