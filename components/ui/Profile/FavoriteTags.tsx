'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '../Tags/DashboardColumns';
import React from 'react';
import { usePolymarketData } from '@/context/DataContext';

// Import the interface instead of using any
interface AvailableTagWithCount {
  tag: string;
  event_count: number;
  isFavorite?: boolean;
}

export function FavoriteTags() {
  // Use availableTagsQuery instead of tagData
  const { availableTagsQuery } = usePolymarketData();
  const { data: availableTags = [] } = availableTagsQuery(true);

  // Filter to only show favorites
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
        />
      </div>
    </div>
  );
}
