'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { PricesColumns } from '../Prices/PricesColumns';
import React from 'react';
import { PriceData } from '@/utils/types';

interface FavoritePricesProps {
  prices: PriceData[];
}

export function FavoritePrices({ prices }: FavoritePricesProps) {
  const favorites = prices?.filter((p) => p.isFavorite) || [];

  if (!favorites.length) {
    return null;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-black flex items-center gap-2 pt-4 pb-1">
        Favorite Prices
      </h2>
      <div className="py-6 pr-6 rounded-lg w-full">
        <DataTable
          columns={PricesColumns()}
          data={favorites}
          sorting={[]}
          onSortingChange={() => {}}
        />
      </div>
    </div>
  );
}
