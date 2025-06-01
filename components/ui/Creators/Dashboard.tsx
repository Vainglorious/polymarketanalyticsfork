'use client';

import React, { useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { CreatorColumns } from '@/components/ui/Creators/DashboardColumns';
import CreatorFilter from '@/components/ui/Filters/CreatorFilter';
import { usePolymarketData } from '@/context/DataContext';

// Add this interface to define the structure of creator data
interface CreatorData {
  creator_name: string;
  market_count: number;
  total_volume: number;
  isFavorite?: boolean;
}

export function Dashboard() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'total_volume', desc: true }
  ]);
  const [selectedCreator, setSelectedCreator] = useState<string[]>([]);

  // Use the updated creatorDataQuery, passing selectedCreator as searchQuery and full sorting array
  const creatorQueryResult = usePolymarketData().creatorDataQuery(
    selectedCreator.length > 0 ? selectedCreator[0] : undefined,
    sorting, // Pass the full array
    true // Enable the query
  );
  const creatorData = creatorQueryResult.data || [];
  const isLoadingCreators = creatorQueryResult.isLoading;
  const isErrorCreators = creatorQueryResult.isError;

  // Get list of all creators
  const allCreators = React.useMemo(() => {
    return Array.from(
      new Set(
        (creatorData as CreatorData[]).map((creator) => creator.creator_name)
      )
    ).sort();
  }, [creatorData]);

  // Check for initial loading: either actively loading OR no data and no error (initial state)
  const isInitialLoading =
    isLoadingCreators || (creatorData.length === 0 && !isErrorCreators);

  if (isInitialLoading) {
    return (
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isErrorCreators ? (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <p className="text-red-500 text-lg mb-2">Error loading creators.</p>
          <p className="text-gray-600">Please try again later.</p>
        </div>
      ) : (
        <div>
          <div className="mb-6">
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
