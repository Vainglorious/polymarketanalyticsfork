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

  // Get list of all creators
  const allCreators = React.useMemo(() => {
    return Array.from(
      new Set(
        (creatorData as CreatorData[]).map((creator) => creator.creator_name)
      )
    ).sort();
  }, [creatorData]);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isLoadingCreators ? (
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
          />
        </div>
      )}
    </section>
  );
}
