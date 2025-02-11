'use client';

import React, { useEffect, useState } from 'react';
import { SortingState } from '@tanstack/react-table';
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
  const [marketStats, setMarketStats] = useState<MarketStats[]>([]);
  const [positions, setPositions] = useState<Item[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingPositions, setIsLoadingPositions] = useState(true);
  const [marketsSorting, setMarketsSorting] = useState<SortingState>([
    { id: 'volume', desc: true }
  ]);
  const [positionsSorting, setPositionsSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);

  const decodedCreator = decodeURIComponent(params.creator);

  useEffect(() => {
    const fetchMarketStats = async () => {
      setIsLoadingStats(true);
      try {
        const response = await fetch('/api/markets-dashboard', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ creator: decodedCreator })
        });
        if (!response.ok) {
          throw new Error('Failed to fetch market stats');
        }
        const data = await response.json();
        setMarketStats(data.data);
      } catch (error) {
        console.error('Error fetching market stats:', error);
      } finally {
        setIsLoadingStats(false);
      }
    };

    const fetchPositions = async () => {
      setIsLoadingPositions(true);
      try {
        const response = await fetch('/api/markets-positions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ creator: decodedCreator })
        });
        if (!response.ok) {
          throw new Error('Failed to fetch positions');
        }
        const data = await response.json();
        setPositions(data.data);
      } catch (error) {
        console.error('Error fetching positions:', error);
      } finally {
        setIsLoadingPositions(false);
      }
    };

    fetchMarketStats();
    fetchPositions();
  }, [decodedCreator]);

  return (
    <main>
      <div className="flex-grow bg-[#1652f0]">
        <div className="max-w-7xl mx-auto pt-4 sm:px-6 lg:px-8">
          <div className="px-4 py-2 sm:px-0">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 mb-6">
              <div className="col-span-1 sm:col-span-8">
                <div className="flex items-center gap-4">
                  <h1 className="text-4xl font-display text-white mb-2">
                    {decodedCreator}
                  </h1>
                </div>
                <TagStats
                  marketStats={marketStats}
                  positions={positions}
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
            <TagMarkets
              marketStats={marketStats}
              isLoadingStats={isLoadingStats}
              marketsSorting={marketsSorting}
              setMarketsSorting={setMarketsSorting}
            />
            <TagWinnersLosers
              positions={positions}
              isLoading={isLoadingPositions}
              tag={decodedCreator}
            />
            <TagPositions
              positions={positions}
              isLoadingPositions={isLoadingPositions}
              positionsSorting={positionsSorting}
              setPositionsSorting={setPositionsSorting}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
