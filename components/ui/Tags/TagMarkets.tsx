import React from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { MarketStats } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from '@/components/ui/Markets/DashboardColumns';

interface TagMarketsProps {
  marketStats: MarketStats[];
  isLoadingStats: boolean;
  marketsSorting: SortingState;
  setMarketsSorting: OnChangeFn<SortingState>;
}

export function TagMarkets({
  marketStats,
  isLoadingStats,
  marketsSorting,
  setMarketsSorting
}: TagMarketsProps) {
  return (
    <>
      <h2 className="text-2xl font-bold mb-4 text-white">Markets</h2>
      {isLoadingStats ? (
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-orange-500" />
        </div>
      ) : (
        <div className="mb-8">
          <DataTable
            columns={DashboardColumns}
            data={marketStats}
            sorting={marketsSorting}
            onSortingChange={setMarketsSorting}
          />
        </div>
      )}
    </>
  );
}
