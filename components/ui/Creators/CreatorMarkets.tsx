'use client';

import React from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from '@/components/ui/Markets/DashboardColumns';
import { usePolymarketData } from '@/context/DataContext';
import { MarketStats } from '@/utils/types';

interface CreatorMarketsProps {
  creator: string;
  isLoadingStats: boolean;
  marketsSorting: SortingState;
  setMarketsSorting: OnChangeFn<SortingState>;
}

export function CreatorMarkets({
  creator,
  isLoadingStats,
  marketsSorting,
  setMarketsSorting
}: CreatorMarketsProps) {
  const { marketStatsQuery } = usePolymarketData();
  const { data: marketStatsData = [] } = marketStatsQuery({ creator });

  const columns = DashboardColumns();

  return (
    <>
      <h2 className="text-2xl font-bold mb-4 text-black">Markets</h2>
      {isLoadingStats ? (
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
        </div>
      ) : (
        <div className="mb-8">
          <DataTable
            columns={columns}
            data={marketStatsData}
            sorting={marketsSorting}
            onSortingChange={setMarketsSorting}
          />
        </div>
      )}
    </>
  );
}
