'use client';

import React, { useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { PricesColumns } from './PricesColumns';
import { useMarketData } from '@/context/MarketDataContext';

export function Dashboard({ showOnlyFavorites = false }) {
  const { priceData, isLoading, refreshData } = useMarketData();
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'pct_change_1h', desc: true }
  ]);

  // Filter data based on selections
  const filteredPriceData = React.useMemo(() => {
    if (showOnlyFavorites) {
      return priceData.filter(price => price.isFavorite);
    }
    return priceData;
  }, [priceData, showOnlyFavorites]);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
        </div>
      ) : (
        <div>
          <DataTable
            columns={PricesColumns()}
            data={filteredPriceData}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </div>
      )}
    </section>
  );
}
