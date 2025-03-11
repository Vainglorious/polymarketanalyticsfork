'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '../Markets/DashboardColumns';
import React from 'react';
import { MarketStats } from '@/utils/types';

interface FavoriteMarketsProps {
  markets: MarketStats[];
}

export function FavoritesMarkets({ markets }: FavoriteMarketsProps) {
  const favorites = markets.filter((m) => m.isFavorite);

  if (favorites.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-black flex items-center gap-2 pt-4 pb-1">
        Favorite Markets
      </h2>
      <div className="py-6 pr-6 rounded-lg w-full">
        <DataTable
          columns={DashboardColumns()}
          data={favorites}
          sorting={[]}
          onSortingChange={() => {}}
        />
      </div>
    </div>
  );
}
