'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '@/components/ui/Traders/DashboardColumns';
import { TraderPnlItem } from '@/utils/types';
import { useState } from 'react';
import { SortingState } from '@tanstack/react-table';

interface FavoriteTradersProps {
  traders: TraderPnlItem[];
}

export function FavoriteTraders({ traders }: FavoriteTradersProps) {
  const favoriteTraders = traders.filter((trader) => trader.isFavorite);
  const [sorting, setSorting] = useState<SortingState>([]);

  if (favoriteTraders.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-black flex items-center gap-2 pt-4 pb-1">
        Favorite Traders
      </h2>
      <div className="py-6 pr-6 rounded-lg w-full">
        <DataTable
          columns={DashboardColumns({ showTraderTags: false })}
          data={favoriteTraders}
          sorting={sorting}
          onSortingChange={setSorting}
        />
      </div>
    </div>
  );
}
