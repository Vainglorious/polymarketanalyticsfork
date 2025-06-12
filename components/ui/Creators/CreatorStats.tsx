import React from 'react';
import { MarketStats, Item } from '@/utils/types';

interface CreatorStatsProps {
  marketStats: MarketStats[];
  positions: Item[] | { data: Item[] };
  isLoadingStats: boolean;
  isLoadingPositions: boolean;
}

export function CreatorStats({
  marketStats,
  positions,
  isLoadingStats,
  isLoadingPositions
}: CreatorStatsProps) {
  const formatNumber = (num: number) => {
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      useGrouping: true
    });
  };

  if (isLoadingStats) return null;

  const totalVolume = marketStats.reduce(
    (sum, market) => sum + market.volume,
    0
  );
  const marketCount = marketStats.length;

  // Calculate active markets count (where closed is false)
  const activeMarketCount = marketStats.filter(
    (market) => !market.closed
  ).length;

  // Calculate total open interest
  const totalOpenInterest = marketStats.reduce(
    (sum, market) => sum + market.total_open_interest,
    0
  );

  // Handle both array and object with data property
  const positionsArray = Array.isArray(positions)
    ? positions
    : positions?.data || [];

  return (
    <div className="flex flex-wrap gap-3 items-center mt-4">
      <div className="bg-white/10 px-3 py-1 rounded-full">
        <span className="text-white/90 text-sm">
          <b>Active Markets:</b> {formatNumber(activeMarketCount)}
        </span>
      </div>
      <div className="bg-white/10 px-3 py-1 rounded-full">
        <span className="text-white/90 text-sm">
          <b>Total Markets:</b> {formatNumber(marketCount)}
        </span>
      </div>
      <div className="bg-white/10 px-3 py-1 rounded-full">
        <span className="text-white/90 text-sm">
          <b>Volume:</b> ${formatNumber(totalVolume)}
        </span>
      </div>
      <div className="bg-white/10 px-3 py-1 rounded-full">
        <span className="text-white/90 text-sm">
          <b>Open Interest:</b> ${formatNumber(totalOpenInterest)}
        </span>
      </div>
    </div>
  );
}
