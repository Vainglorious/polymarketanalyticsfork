'use client';

import React, { useState } from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { MarketStats, Item } from '@/lib/utils';
import { TagMarkets } from '@/components/ui/Tags/TagMarkets';
import { TagPositions } from '@/components/ui/Tags/TagPositions';
import { TagWinnersLosers } from '@/components/ui/Tags/TagWinnersLosers';
import { TagStats } from '@/components/ui/Tags/TagStats';
import { useMarketData } from '@/context/MarketDataContext';

type Props = {
  params: {
    creator: string;
  };
};

export default function CreatorPageClient({ params }: Props) {
  const decodedCreator = decodeURIComponent(params.creator);
  const { 
    creatorMarketStatsQuery,
    creatorPositionsQuery,
    isUpdatingFavorite
  } = useMarketData();

  const { 
    data: marketStatsData, 
    isLoading: isLoadingStats, 
    isError: isMarketDataError 
  } = creatorMarketStatsQuery(decodedCreator);

  const { 
    data: positionsData, 
    isLoading: isLoadingPositions, 
    isError: isPositionsError 
  } = creatorPositionsQuery(decodedCreator);

  const [sortingStates, setSortingStates] = useState({
    markets: [{ id: 'volume', desc: true }] as SortingState,
    positions: [{ id: 'overall_gain_usd', desc: true }] as SortingState
  });

  const showError = isMarketDataError || isPositionsError;

  const handleMarketsSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSortingStates((prev) => ({
      ...prev,
      markets: typeof updater === 'function' ? updater(prev.markets) : updater
    }));
  };

  const handlePositionsSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSortingStates((prev) => ({
      ...prev,
      positions: typeof updater === 'function' ? updater(prev.positions) : updater
    }));
  };

  return (
    <main>
      <div className="flex-grow bg-[#1652f0]">
        <div className="max-w-7xl mx-auto pt-4 sm:px-6 lg:px-8">
          <div className="px-4 py-2 sm:px-0">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 mb-6">
              <div className="col-span-1 sm:col-span-8">
                <div className="flex items-center gap-4">
                  <h2 className="text-4xl font-display text-white mb-2">
                    {decodedCreator}
                  </h2>
                </div>
                <TagStats
                  marketStats={marketStatsData?.data || []}
                  positions={positionsData?.data || []}
                  isLoadingStats={isLoadingStats}
                  isLoadingPositions={isLoadingPositions}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-white">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {showError ? (
              <div className="text-red-500">Error loading data. Please try again later.</div>
            ) : (
              <>
                <TagMarkets
                  tag={decodedCreator}
                  isLoadingStats={isLoadingStats}
                  marketsSorting={sortingStates.markets}
                  setMarketsSorting={handleMarketsSortingChange}
                />
                <TagWinnersLosers
                  positions={positionsData?.data || []}
                  isLoading={isLoadingPositions}
                  tag={decodedCreator}
                />
                <TagPositions
                  positions={positionsData?.data || []}
                  isLoadingPositions={isLoadingPositions}
                  positionsSorting={sortingStates.positions}
                  setPositionsSorting={handlePositionsSortingChange}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
