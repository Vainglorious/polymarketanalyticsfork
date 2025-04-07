import React from 'react';
import { MarketStats, Item } from '@/utils/types';

interface TagStatsProps {
  marketStats: MarketStats[];
  positions: Item[] | { data: Item[] };
  isLoadingStats: boolean;
  isLoadingPositions: boolean;
}

export function TagStats({
  marketStats,
  positions,
  isLoadingStats,
  isLoadingPositions
}: TagStatsProps) {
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

  // Handle both array and object with data property
  const positionsArray = Array.isArray(positions)
    ? positions
    : positions?.data || [];

  return (
    <div className="flex flex-wrap gap-3 items-center mt-4">
      <div className="bg-white/10 px-3 py-1 rounded-full">
        <span className="text-white/90 text-sm">
          <b>Volume:</b> ${formatNumber(totalVolume)}
        </span>
      </div>
      <div className="bg-white/10 px-3 py-1 rounded-full">
        <span className="text-white/90 text-sm">
          <b>Markets:</b> {formatNumber(marketCount)}
        </span>
      </div>
      {!isLoadingPositions && positionsArray.length > 0 && (
        <div className="bg-white/10 px-3 py-1 rounded-full">
          <span className="text-white/90 text-sm">
            <b>Unique Traders:</b>{' '}
            {formatNumber(new Set(positionsArray.map((p) => p.trader_id)).size)}
          </span>
        </div>
      )}
    </div>
  );
}
