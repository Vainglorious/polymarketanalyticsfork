'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from './DashboardColumns';
import CategoryFilter from '@/components/ui/Filters/CategoryFilter';
import { usePolymarketData } from '@/context/DataContext';

// Define the new data structure - updated to include event_count
interface AvailableTagWithCount {
  tag: string;
  event_count: number;
  isFavorite?: boolean; // Keep optional favorite flag if needed client-side
}

export function Dashboard() {
  // Use the new query
  const { availableTagsQuery } = usePolymarketData();
  // Fetch the data, enable the query
  const tagQueryResult = availableTagsQuery(true);
  // Data structure is now { tag: string, event_count: number }[] from API
  // Cast to the correct type here
  const availableTags = (tagQueryResult.data || []) as AvailableTagWithCount[];
  const isLoadingTags = tagQueryResult.isLoading;
  const isErrorTags = tagQueryResult.isError; // Added for error handling

  // Remove state for sorting as the new data doesn't have sortable stats columns
  // const [sorting, setSorting] = useState<SortingState>([
  //  { id: 'total_volume', desc: true },
  // ]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const allTags = React.useMemo(() => {
    // Map directly from the new data structure
    return availableTags.map((item: AvailableTagWithCount) => item.tag).sort();
  }, [availableTags]);

  const filteredTagData = React.useMemo(() => {
    if (selectedTags.length === 0) return availableTags;
    // Filter based on the tag property
    return availableTags.filter((item: AvailableTagWithCount) =>
      selectedTags.includes(item.tag)
    );
  }, [availableTags, selectedTags]);

  // Check for initial loading: either actively loading OR no data and no error (initial state)
  const isInitialLoading =
    isLoadingTags || (availableTags.length === 0 && !isErrorTags);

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
          {/* Adjust column count based on TagsDashboardColumns */}
          <div className="border-b border-gray-200 bg-gray-50 py-3 px-4 grid grid-cols-2 gap-4">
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
                  // Adjust column count based on TagsDashboardColumns
                  className="py-3 px-4 grid grid-cols-2 gap-4 items-center"
                >
                  <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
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
      {isErrorTags ? (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <p className="text-red-500 text-lg mb-2">Error loading tags.</p>
          <p className="text-gray-600">Please try again later.</p>
        </div>
      ) : (
        <div>
          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                {/* Keep filter, user can still filter by name */}
                <CategoryFilter
                  categories={allTags}
                  selectedCategories={selectedTags}
                  onSelect={setSelectedTags}
                />
              </div>
            </div>
          </div>
          {/* Update DataTable generic type and remove sorting props */}
          <DataTable<AvailableTagWithCount, any>
            columns={DashboardColumns()} // Now columns match the DataTable type
            data={filteredTagData}
            // Remove sorting props
            // sorting={sorting}
            // onSortingChange={setSorting}
            noResultsMessage="No tags found."
            // Add error message prop for DataTable if it supports it, or handle error display above
            errorMessage="Error loading tags. Please try again later."
          />
        </div>
      )}
    </section>
  );
}
