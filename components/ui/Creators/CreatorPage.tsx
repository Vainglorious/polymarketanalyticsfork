'use client';

import React, { useEffect, useState } from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { MarketStats, Item } from '@/lib/utils';
import { TagMarkets } from '@/components/ui/Tags/TagMarkets';
import { TagPositions } from '@/components/ui/Tags/TagPositions';
import { TagWinnersLosers } from '@/components/ui/Tags/TagWinnersLosers';
import { TagStats } from '@/components/ui/Tags/TagStats';

type Props = {
  params: {
    creator: string;
  };
};

export default function CreatorPageClient({ params }: Props) {
  // Group data-related states
  const [dataStates, setDataStates] = useState({
    marketStats: [] as MarketStats[],
    positions: [] as Item[]
  });

  // Group loading states
  const [loadingStates, setLoadingStates] = useState({
    stats: true,
    positions: true
  });

  // Group sorting states
  const [sortingStates, setSortingStates] = useState({
    markets: [{ id: 'volume', desc: true }] as SortingState,
    positions: [{ id: 'overall_gain_usd', desc: true }] as SortingState
  });

  const decodedCreator = decodeURIComponent(params.creator);

  useEffect(() => {
    const fetchAllData = async () => {
      setLoadingStates({
        stats: true,
        positions: true
      });

      try {
        // Fetch all data in parallel
        const [marketStatsResponse, positionsResponse] = await Promise.all([
          fetch('/api/markets-dashboard', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ creator: decodedCreator })
          }),
          fetch('/api/markets-positions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ creator: decodedCreator })
          })
        ]);

        if (!marketStatsResponse.ok || !positionsResponse.ok) {
          throw new Error('Failed to fetch data');
        }

        // Process all responses in parallel
        const [marketStatsData, positionsData] = await Promise.all([
          marketStatsResponse.json(),
          positionsResponse.json()
        ]);

        // Update data states in a single call
        setDataStates({
          marketStats: marketStatsData.data || [],
          positions: positionsData.data || []
        });
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoadingStates({
          stats: false,
          positions: false
        });
      }
    };

    fetchAllData();
  }, [decodedCreator]);

  const handleMarketsSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSortingStates((prev) => ({
      ...prev,
      markets: typeof updater === 'function' ? updater(prev.markets) : updater
    }));
  };

  const handlePositionsSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSortingStates((prev) => ({
      ...prev,
      positions:
        typeof updater === 'function' ? updater(prev.positions) : updater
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
                  marketStats={dataStates.marketStats}
                  positions={dataStates.positions}
                  isLoadingStats={loadingStates.stats}
                  isLoadingPositions={loadingStates.positions}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-white">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <TagMarkets
              marketStats={dataStates.marketStats}
              isLoadingStats={loadingStates.stats}
              marketsSorting={sortingStates.markets}
              setMarketsSorting={handleMarketsSortingChange}
            />
            <TagWinnersLosers
              positions={dataStates.positions}
              isLoading={loadingStates.positions}
              tag={decodedCreator}
            />
            <TagPositions
              positions={dataStates.positions}
              isLoadingPositions={loadingStates.positions}
              positionsSorting={sortingStates.positions}
              setPositionsSorting={handlePositionsSortingChange}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
