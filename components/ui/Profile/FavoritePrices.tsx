'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { PricesColumns } from '../Prices/PricesColumns';
import { useMarketData } from '@/context/MarketDataContext';
import { Loader2 } from 'lucide-react';
import React from 'react';

export default function FavoritePrices() {
  const { priceData =[], isLoading } = useMarketData();
  
  const favorites = priceData.filter(p => p.isFavorite);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
      </div>
    );
  }

  return (
    <div className="p-6 rounded-lg w-full">
      {favorites.length > 0 ? (
        <DataTable
          columns={PricesColumns()}
          data={favorites}
          sorting={[]}
          onSortingChange={() => {}}
        />
      ) : (
        <p className="text-gray-500">You haven't favorited any prices yet.</p>
      )}
    </div>
  );
} 