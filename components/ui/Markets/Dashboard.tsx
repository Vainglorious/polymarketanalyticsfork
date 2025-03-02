'use client';

import React, { useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from './DashboardColumns';
import StatusFilter from '@/components/ui/Filters/StatusFilter';
import CategoryFilter from '@/components/ui/Filters/CategoryFilter';
import { useMarketData } from '@/context/MarketDataContext';

export function Dashboard() {
  const { marketData: initialMarketData, isLoading, updateFavorite } = useMarketData();
  const [localMarketData, setLocalMarketData] = useState(initialMarketData);
  const [sorting, setSorting] = useState<SortingState>([{ id: 'volume', desc: true }]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Update local state when initial data changes
  React.useEffect(() => {
    setLocalMarketData(initialMarketData);
  }, [initialMarketData]);

  const allCategories = React.useMemo(() => {
    const categorySet = new Set<string>();
    localMarketData.forEach((market) => {
      market.tags?.forEach((tag) => categorySet.add(tag));
    });
    return Array.from(categorySet).sort();
  }, [localMarketData]);

  const filteredMarketStats = React.useMemo(() => {
    return localMarketData.filter((market) => {
      const matchesSearch = market.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesStatus =
        selectedStatuses.length === 0 ||
        selectedStatuses.includes(market.closed ? 'Closed' : 'Active');
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.some((category) => market.tags?.includes(category));
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [localMarketData, searchQuery, selectedStatuses, selectedCategories]);

  const handleFavoriteUpdate = async (eventId: string, isFavorite: boolean) => {
    try {
      // The mutation will handle the optimistic update and state management
      await updateFavorite({
        marketId: eventId,
        isFavorite
      });
    } catch (error) {
      console.error('Error updating favorites:', error);
    }
  };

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
                <input
                  type="search"
                  placeholder="Search markets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none text-gray-900 text-sm transition-colors"
                />
              </div>
              <div>
                <StatusFilter
                  selectedStatuses={selectedStatuses}
                  onSelect={setSelectedStatuses}
                  className="w-full"
                />
              </div>
              <div>
                <CategoryFilter
                  categories={allCategories}
                  selectedCategories={selectedCategories}
                  onSelect={setSelectedCategories}
                  className="w-full"
                />
              </div>
            </div>
          </div>
          <DataTable
            columns={DashboardColumns(handleFavoriteUpdate)}
            data={filteredMarketStats}
            sorting={sorting}
            onSortingChange={setSorting}
            className="rounded-lg border border-gray-200 shadow-sm"
          />
        </div>
      )}
    </section>
  );
}

export default Dashboard;
