'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '../Markets/DashboardColumns';
import React, { useState } from 'react';
import { MarketStats } from '@/utils/types';
import { SortingState } from '@tanstack/react-table';

interface FavoriteMarketsProps {
  markets: MarketStats[];
}

export function FavoritesMarkets({ markets }: FavoriteMarketsProps) {
  const favorites = markets.filter((m) => m.isFavorite);
  const [sorting, setSorting] = useState<SortingState>([]);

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
          sorting={sorting}
          onSortingChange={setSorting}
        />
      </div>
    </div>
  );
}
