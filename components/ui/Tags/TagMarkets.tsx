'use client';

import React from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from '@/components/ui/Markets/DashboardColumns';
import { usePolymarketData } from '@/context/DataContext';
import { MarketStats } from '@/utils/types';

interface TagMarketsProps {
  tag: string;
  isLoadingStats: boolean;
  marketsSorting: SortingState;
  setMarketsSorting: OnChangeFn<SortingState>;
}

export function TagMarkets({
  tag,
  isLoadingStats,
  marketsSorting,
  setMarketsSorting
}: TagMarketsProps) {
  const { marketQuery } = usePolymarketData();
  const { data: marketData = [], isLoading } = marketQuery;

  const filteredMarkets = React.useMemo(() => {
    return marketData.filter((market: MarketStats) =>
      market.tags?.includes(tag)
    );
  }, [marketData, tag]);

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
            data={filteredMarkets}
            sorting={marketsSorting}
            onSortingChange={setMarketsSorting}
          />
        </div>
      )}
    </>
  );
}
