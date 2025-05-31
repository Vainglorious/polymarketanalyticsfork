'use client';

import { BarChart3, Users, Layers } from 'lucide-react';
import CountUpAnimation from '@/components/ui/CountUpAnimation';
import { usePolymarketData } from '@/context/DataContext';
import { motion } from 'framer-motion';

export function Home() {
  const { overallStatsQuery } = usePolymarketData();
  const {
    data: overallStats,
    isLoading: isLoadingOverallStats,
    isError: isErrorOverallStats
  } = overallStatsQuery(true);

  return (
    <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-col sm:space-y-4 sm:h-[400px] sm:justify-between">
      {/* Total Traders */}
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-lg p-2 sm:p-6 border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
      >
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-gray-600 text-xs sm:text-sm font-medium">
            Total Traders
          </span>
          <Users className="h-3 w-3 sm:h-5 sm:w-5 text-blue-500" />
        </div>
        <div className="text-lg sm:text-3xl font-bold text-gray-900">
          {isLoadingOverallStats ? (
            <div className="h-6 sm:h-9 w-full sm:w-32 bg-gray-200 animate-pulse rounded" />
          ) : isErrorOverallStats ? (
            'Error'
          ) : (
            <>
              <CountUpAnimation end={Number(overallStats?.trader_count || 0)} />
              {/* <span className="text-green-600 text-sm ml-2">
                <TrendingUp className="inline h-3 w-3 mb-1" /> Active
              </span> */}
            </>
          )}
        </div>
      </motion.div>

      {/* Total Markets */}
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="bg-white rounded-lg p-2 sm:p-6 border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
      >
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-gray-600 text-xs sm:text-sm font-medium">
            Total Markets
          </span>
          <BarChart3 className="h-3 w-3 sm:h-5 sm:w-5 text-blue-500" />
        </div>
        <div className="text-lg sm:text-3xl font-bold text-gray-900">
          {isLoadingOverallStats ? (
            <div className="h-6 sm:h-9 w-full sm:w-32 bg-gray-200 animate-pulse rounded" />
          ) : isErrorOverallStats ? (
            'Error'
          ) : (
            <>
              <CountUpAnimation end={Number(overallStats?.market_count || 0)} />
              {/* <span className="text-green-600 text-sm ml-2">
                <TrendingUp className="inline h-3 w-3 mb-1" /> Growing
              </span> */}
            </>
          )}
        </div>
      </motion.div>

      {/* Active Positions */}
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="bg-white rounded-lg p-2 sm:p-6 border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
      >
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-gray-600 text-xs sm:text-sm font-medium">
            Total Positions
          </span>
          <Layers className="h-3 w-3 sm:h-5 sm:w-5 text-blue-500" />
        </div>
        <div className="text-lg sm:text-3xl font-bold text-gray-900">
          {isLoadingOverallStats ? (
            <div className="h-6 sm:h-9 w-full sm:w-32 bg-gray-200 animate-pulse rounded" />
          ) : isErrorOverallStats ? (
            'Error'
          ) : (
            <>
              <CountUpAnimation
                end={Number(overallStats?.position_count || 0)}
              />
              {/* <span className="text-green-600 text-sm ml-2">
                <TrendingUp className="inline h-3 w-3 mb-1" /> +5.8%
              </span> */}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
