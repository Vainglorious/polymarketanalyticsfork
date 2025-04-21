'use client';

import React, { useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from './DashboardColumns';
import CategoryFilter from '@/components/ui/Filters/CategoryFilter';
import { usePolymarketData } from '@/context/DataContext';
import { TagStats } from '@/utils/types';

export function Dashboard() {
  const { tagDataQuery } = usePolymarketData();
  const tagQueryResult = tagDataQuery(true);
  const tagData = tagQueryResult.data || [];
  const isLoadingTags = tagQueryResult.isLoading;
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'total_volume', desc: true }
  ]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const allTags = React.useMemo(() => {
    return (tagData as TagStats[]).map((stat) => stat.tag).sort();
  }, [tagData]);

  const filteredTagStats = React.useMemo(() => {
    if (selectedTags.length === 0) return tagData;
    return (tagData as TagStats[]).filter((stat) =>
      selectedTags.includes(stat.tag)
    );
  }, [tagData, selectedTags]);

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
                <CategoryFilter
                  categories={allTags}
                  selectedCategories={selectedTags}
                  onSelect={setSelectedTags}
                />
              </div>
            </div>
          </div>
          <DataTable<TagStats, any>
            columns={DashboardColumns()}
            data={filteredTagStats as TagStats[]}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </div>
      )}
    </section>
  );
}
