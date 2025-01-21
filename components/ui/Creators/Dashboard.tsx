'use client';

import React, { useEffect, useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { MarketStats } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { CreatorColumns } from '@/components/ui/Creators/DashboardColumns';
import CreatorFilter from '@/components/ui/Filters/CreatorFilter';

export function Dashboard() {
  const [marketStats, setMarketStats] = useState<MarketStats[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'total_volume', desc: true }
  ]);
  const [selectedCreator, setSelectedCreator] = useState<string | null>(null);

  useEffect(() => {
    const fetchMarketStats = async () => {
      setIsLoadingStats(true);
      try {
        const response = await fetch('/api/markets-dashboard', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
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

    fetchMarketStats();
  }, []);

  // Get list of all creators
  const allCreators = React.useMemo(() => {
    const creatorSet = new Set<string>();
    marketStats.forEach((market) => {
      if (market.creator_name && market.creator_name !== 'None') {
        creatorSet.add(market.creator_name);
      }
    });
    return Array.from(creatorSet).sort();
  }, [marketStats]);

  // Group markets by creator and calculate stats
  const creatorStats = React.useMemo(() => {
    const statsByCreator = marketStats.reduce(
      (acc, market) => {
        const creator = market.creator_name;
        if (!creator || creator === 'None') return acc;

        if (!acc[creator]) {
          acc[creator] = {
            creator_name: creator,
            market_count: 0,
            total_volume: 0
          };
        }
        acc[creator].market_count++;
        acc[creator].total_volume = Math.round(
          acc[creator].total_volume + market.volume
        );
        return acc;
      },
      {} as Record<string, any>
    );

    return Object.values(statsByCreator);
  }, [marketStats]);

  // Filter creator stats based on selection
  const filteredCreatorStats = React.useMemo(() => {
    if (!selectedCreator) return creatorStats;
    return creatorStats.filter((stat) => stat.creator_name === selectedCreator);
  }, [creatorStats, selectedCreator]);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isLoadingStats ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
        </div>
      ) : (
        <div>
          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <CreatorFilter
                  creators={allCreators}
                  selectedCreator={selectedCreator}
                  onSelect={setSelectedCreator}
                />
              </div>
            </div>
          </div>
          <DataTable
            columns={CreatorColumns}
            data={filteredCreatorStats}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </div>
      )}
    </section>
  );
}
