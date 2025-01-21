'use client';

import React, { useEffect, useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from './DashboardColumns';
import CategoryFilter from '@/components/ui/Filters/CategoryFilter';
import { MarketStats } from '@/lib/utils';

interface TagStats {
  tag: string;
  market_count: number;
  total_volume: number;
}

export function Dashboard() {
  const [marketStats, setMarketStats] = useState<MarketStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'total_volume', desc: true }
  ]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    const fetchMarketStats = async () => {
      setIsLoading(true);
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
        setIsLoading(false);
      }
    };

    fetchMarketStats();
  }, []);

  // Process market stats to get tag stats
  const tagStats = React.useMemo(() => {
    const statsByTag = marketStats.reduce(
      (acc, market) => {
        market.tags?.forEach((tag) => {
          if (!tag || tag === 'All') return;

          if (!acc[tag]) {
            acc[tag] = {
              tag,
              market_count: 0,
              total_volume: 0
            };
          }
          acc[tag].market_count++;
          acc[tag].total_volume = Math.round(
            acc[tag].total_volume + market.volume
          );
        });
        return acc;
      },
      {} as Record<string, TagStats>
    );

    return Object.values(statsByTag);
  }, [marketStats]);

  const allTags = React.useMemo(() => {
    return tagStats.map((stat) => stat.tag).sort();
  }, [tagStats]);

  const filteredTagStats = React.useMemo(() => {
    if (selectedTags.length === 0) return tagStats;
    return tagStats.filter((stat) => selectedTags.includes(stat.tag));
  }, [tagStats, selectedTags]);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
        </div>
      ) : (
        <div>
          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <CategoryFilter
                  categories={allTags}
                  selectedCategories={selectedTags}
                  onSelect={setSelectedTags}
                />
              </div>
            </div>
          </div>
          <DataTable
            columns={DashboardColumns}
            data={filteredTagStats}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </div>
      )}
    </section>
  );
}
