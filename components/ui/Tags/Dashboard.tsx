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

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isLoadingTags ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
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
          />
        </div>
      )}
    </section>
  );
}
