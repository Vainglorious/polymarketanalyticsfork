'use client';

import React, { useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { CreatorColumns } from '@/components/ui/Creators/DashboardColumns';
import CreatorFilter from '@/components/ui/Filters/CreatorFilter';
import { usePolymarketData } from '@/context/DataContext';

// Add this interface to define the structure of creator data
interface CreatorData {
  creator_name: string;
  creator_url: string | null;
  creator_image: string | null;
  market_count: number;
  active_market_count: number;
  total_volume: number;
  open_interest: number;
  isFavorite?: boolean;
}

export function Dashboard() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'open_interest', desc: true }
  ]);
  const [selectedCreator, setSelectedCreator] = useState<string[]>([]);

  // Fetch all data once (search and sorting handled client-side)
  const creatorQueryResult = usePolymarketData().creatorDataQuery(true);
  const allCreatorData = creatorQueryResult.data || [];
  const isLoadingCreators = creatorQueryResult.isLoading;
  const isErrorCreators = creatorQueryResult.isError;

  // Get list of all creators
  const allCreators = React.useMemo(() => {
    return Array.from(
      new Set(
        (allCreatorData as CreatorData[]).map((creator) => creator.creator_name)
      )
    ).sort();
  }, [allCreatorData]);

  // Client-side filtering and sorting
  const creatorData = React.useMemo(() => {
    let filteredData = [...allCreatorData] as CreatorData[];

    // Apply search filter - support multiple selected creators
    if (selectedCreator.length > 0) {
      filteredData = filteredData.filter((creator) =>
        selectedCreator.some((selectedName) =>
          creator.creator_name
            .toLowerCase()
            .includes(selectedName.toLowerCase())
        )
      );
    }

    // Apply sorting
    if (sorting.length > 0) {
      const sort = sorting[0];
      filteredData.sort((a, b) => {
        let aValue: any = a[sort.id as keyof CreatorData];
        let bValue: any = b[sort.id as keyof CreatorData];

        // Handle string sorting
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }

        // Handle null/undefined values
        if (aValue == null && bValue == null) return 0;
        if (aValue == null) return sort.desc ? 1 : -1;
        if (bValue == null) return sort.desc ? -1 : 1;

        let comparison = 0;
        if (aValue < bValue) comparison = -1;
        else if (aValue > bValue) comparison = 1;

        return sort.desc ? -comparison : comparison;
      });
    }

    return filteredData;
  }, [allCreatorData, selectedCreator, sorting]);

  // Check for initial loading: either actively loading OR no data and no error (initial state)
  const isInitialLoading =
    isLoadingCreators || (creatorData.length === 0 && !isErrorCreators);

  if (isInitialLoading) {
    return (
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8">
        {/* Filter Skeleton */}
        <div className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
        {/* Table Skeleton */}
        <div className="overflow-hidden border border-gray-200 rounded bg-white">
          {/* Table Header Skeleton */}
          <div className="border-b border-gray-200 bg-gray-50 py-3 px-4 grid grid-cols-3 gap-4">
            <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
          </div>
          {/* Table Body Skeleton */}
          <div className="divide-y divide-gray-200 bg-white">
            {Array(5)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="py-3 px-4 grid grid-cols-3 gap-4 items-center"
                >
                  <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                </div>
              ))}
          </div>
          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mx-auto"></div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8">
      {isErrorCreators ? (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <p className="text-red-500 text-lg mb-2">Error loading creators.</p>
          <p className="text-gray-600">Please try again later.</p>
        </div>
      ) : (
        <div>
          <div className="mb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <CreatorFilter
                  creators={allCreators}
                  selectedCreators={selectedCreator}
                  onSelect={setSelectedCreator}
                />
              </div>
            </div>
          </div>
          <DataTable
            columns={CreatorColumns}
            data={creatorData as CreatorData[]}
            sorting={sorting}
            onSortingChange={setSorting}
            pageSize={100}
            //isLoading={isLoadingCreators} // isLoading is now handled by the skeleton above
            isError={isErrorCreators} // This can still be useful for DataTable's internal error display
            noResultsMessage="No creators found."
            errorMessage="Error loading creators. Please try again later." // This might be redundant if the top-level error is shown
          />
        </div>
      )}
    </section>
  );
}
