'use client';

import React, { useState } from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { TagMarkets } from '@/components/ui/Tags/TagMarkets';
import { TagPositions } from '@/components/ui/Tags/TagPositions';
import { TagWinnersLosers } from '@/components/ui/Tags/TagWinnersLosers';
import { TagStats } from '@/components/ui/Tags/TagStats';
import { useQuery } from '@tanstack/react-query';
import { useMarketData } from '@/context/MarketDataContext';

type Props = {
  params: {
    tag: string;
  };
};

export default function TagPageClient({ params }: Props) {
  const [sortingStates, setSortingStates] = useState({
    markets: [{ id: 'volume', desc: true }] as SortingState,
    positions: [{ id: 'overall_gain_usd', desc: true }] as SortingState
  });

  const decodedTag = decodeURIComponent(params.tag);
  const { marketData, isLoading: isLoadingStats, isError: isMarketDataError, updateFavorite, isUpdatingFavorite } = useMarketData();

  // Fetch positions with stable query key
  const { 
    data: positions = [], 
    isLoading: isLoadingPositions,
    isError: isPositionsError 
  } = useQuery({
    queryKey: ['positions', decodedTag],
    queryFn: async () => {
      const response = await fetch('/api/markets-positions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tag: decodedTag })
      });
      if (!response.ok) throw new Error('Failed to fetch positions');
      const data = await response.json();
      return data.data || [];
    },
    staleTime: 1000 * 60 * 5,
    enabled: !!decodedTag,
    retry: 1
  });

  // Show error state if any of the queries fail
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

  const handleFavoriteUpdate = async (eventId: string, isFavorite: boolean) => {
    await updateFavorite({
      marketId: eventId,
      isFavorite: !isFavorite
    });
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
                    {decodedTag}
                  </h2>
                </div>
                {showError ? (
                  <div className="text-red-500">Error loading data. Please try again later.</div>
                ) : (
                  <TagStats
                    marketStats={marketData}
                    positions={positions}
                    isLoadingStats={isLoadingStats}
                    isLoadingPositions={isLoadingPositions}
                  />
                )}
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
                  tag={decodedTag}
                  isLoadingStats={isLoadingStats}
                  marketsSorting={sortingStates.markets}
                  setMarketsSorting={handleMarketsSortingChange}
                  isUpdatingFavorite={isUpdatingFavorite}
                />
                <TagWinnersLosers
                  positions={positions}
                  isLoading={isLoadingPositions}
                  tag={decodedTag}
                />
                <TagPositions
                  positions={positions}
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
