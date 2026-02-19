'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '../Tags/DashboardColumns';
import React, { useState } from 'react';
import { usePolymarketData } from '@/context/DataContext';
import { SortingState } from '@tanstack/react-table';

interface AvailableTagWithCount {
  tag: string;
  event_count: number;
  isFavorite?: boolean;
}

export function FavoriteTags() {
  const { availableTagsQuery } = usePolymarketData();
  const { data: availableTags = [] } = availableTagsQuery(true);
  const [sorting, setSorting] = useState<SortingState>([]);

  const favoriteTags = availableTags.filter(
    (tag: AvailableTagWithCount) => tag.isFavorite
  );

  if (favoriteTags.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-black flex items-center gap-2 pt-4 pb-1">
        Favorite Tags
      </h2>
      <div className="py-6 pr-6 rounded-lg w-full">
        <DataTable<AvailableTagWithCount, any>
          columns={DashboardColumns()}
          data={favoriteTags}
          sorting={sorting}
          onSortingChange={setSorting}
        />
      </div>
    </div>
  );
}
