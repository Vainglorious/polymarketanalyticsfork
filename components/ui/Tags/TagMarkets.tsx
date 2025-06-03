'use client';

import React from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from '@/components/ui/Markets/DashboardColumns';
import { MarketStats } from '@/utils/types';

interface TagMarketsProps {
  tag: string;
  isLoadingStats: boolean;
  isError: boolean;
  marketsSorting: SortingState;
  setMarketsSorting: OnChangeFn<SortingState>;
  marketStatsData: MarketStats[];
}

export function TagMarkets({
  tag,
  isLoadingStats,
  isError,
  marketsSorting,
  setMarketsSorting,
  marketStatsData
}: TagMarketsProps) {
  const columns = DashboardColumns();

  return (
    <>
      <h2 className="text-2xl font-display mb-6 text-gray-800 border-b pb-2 border-gray-200">
        All Markets
      </h2>
      {isLoadingStats ? (
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
        </div>
      ) : (
        <div className="mb-8">
          <DataTable
            columns={columns}
            data={isError ? [] : marketStatsData}
            sorting={marketsSorting}
            onSortingChange={setMarketsSorting}
            noResultsMessage="No markets found for this tag."
          />
        </div>
      )}
    </>
  );
}
