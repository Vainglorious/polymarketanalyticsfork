'use client';

import React, { useEffect, useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { MarketStats } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from './DashboardColumns';
import StatusFilter from '@/components/ui/Filters/StatusFilter';
import CategoryFilter from '@/components/ui/Filters/CategoryFilter';
import CreatorFilter from '@/components/ui/Filters/CreatorFilter';

export function Dashboard() {
  const [marketStats, setMarketStats] = useState<MarketStats[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'volume', desc: true }
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedCreator, setSelectedCreator] = useState<string | null>(null);

  useEffect(() => {
    const fetchMarketStats = async () => {
      setIsLoadingStats(true);
      try {
        const response = await fetch('/api/market-stats', {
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

  const allCategories = React.useMemo(() => {
    const categorySet = new Set<string>();
    marketStats.forEach((market) => {
      market.tags?.forEach((tag) => categorySet.add(tag));
    });
    return Array.from(categorySet).sort();
  }, [marketStats]);

  const allCreators = React.useMemo(() => {
    const creatorSet = new Set<string>();
    marketStats.forEach((market) => {
      if (market.creator_name) {
        creatorSet.add(market.creator_name);
      }
    });
    return Array.from(creatorSet).sort();
  }, [marketStats]);

  const filteredMarketStats = React.useMemo(() => {
    return marketStats.filter((market) => {
      // Text search filter
      const matchesSearch = market.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus =
        selectedStatuses.length === 0 ||
        selectedStatuses.includes(market.closed ? 'Closed' : 'Active');

      // Category filter
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.some((category) => market.tags?.includes(category));

      // Creator filter
      const matchesCreator =
        !selectedCreator || market.creator_name === selectedCreator;

      return (
        matchesSearch && matchesStatus && matchesCategory && matchesCreator
      );
    });
  }, [
    marketStats,
    searchQuery,
    selectedStatuses,
    selectedCategories,
    selectedCreator
  ]);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isLoadingStats ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-orange-500" />
        </div>
      ) : (
        <div>
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-4">
              <input
                type="search"
                placeholder="Search markets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full max-w-sm px-3 py-2 bg-black border border-orange-900/60 focus:border-orange-500/50 focus:outline-none text-white text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:w-4 [&::-webkit-search-cancel-button]:h-4 [&::-webkit-search-cancel-button]:bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20fill%3D%22rgb(249%2C%20115%2C%2022)%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M19%206.41L17.59%205%2012%2010.59%206.41%205%205%206.41%2010.59%2012%205%2017.59%206.41%2019%2012%2013.41%2017.59%2019%2019%2017.59%2013.41%2012z%22%2F%3E%3C%2Fsvg%3E')] [&::-webkit-search-cancel-button]:bg-contain [&::-webkit-search-cancel-button]:cursor-pointer"
              />
              <div className="w-48">
                <StatusFilter
                  selectedStatuses={selectedStatuses}
                  onSelect={setSelectedStatuses}
                />
              </div>
              <div className="w-48">
                <CategoryFilter
                  categories={allCategories}
                  selectedCategories={selectedCategories}
                  onSelect={setSelectedCategories}
                />
              </div>
              <div className="w-48">
                <CreatorFilter
                  creators={allCreators}
                  selectedCreator={selectedCreator}
                  onSelect={setSelectedCreator}
                />
              </div>
            </div>
          </div>
          <DataTable
            columns={DashboardColumns}
            data={filteredMarketStats}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </div>
      )}
    </section>
  );
}

export default Dashboard;
