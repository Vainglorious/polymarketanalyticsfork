import React from 'react';
import { MarketStats, Item } from '@/lib/utils';

interface TagStatsProps {
  marketStats: MarketStats[];
  positions: Item[];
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

  return (
    <div className="flex flex-wrap gap-4 text-sm text-orange-300/70">
      <div>
        <span className="font-semibold">Total Volume:</span> $
        {formatNumber(totalVolume)}
      </div>
      <span className="hidden sm:inline">•</span>
      <div>
        <span className="font-semibold">Markets:</span>{' '}
        {formatNumber(marketCount)}
      </div>
      {!isLoadingPositions && (
        <>
          <span className="hidden sm:inline">•</span>
          <div>
            <span className="font-semibold">Unique Traders:</span>{' '}
            {formatNumber(new Set(positions.map((p) => p.trader_id)).size)}
          </div>
        </>
      )}
    </div>
  );
}
