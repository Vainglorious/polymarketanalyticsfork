'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '../Tags/DashboardColumns';
import React, { useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { TagStats } from '@/utils/types';

interface FavoriteTagsProps {
  tags: TagStats[];
}

export function FavoriteTags({ tags }: FavoriteTagsProps) {
  const favoriteTags = tags.filter((tag) => tag.isFavorite);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'total_volume', desc: true }
  ]);

  if (favoriteTags.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-black flex items-center gap-2 pt-4 pb-1">
        Favorite Tags
      </h2>
      <div className="py-6 pr-6 rounded-lg w-full">
        <DataTable<TagStats, any>
          columns={DashboardColumns()}
          data={favoriteTags as TagStats[]}
          sorting={sorting}
          onSortingChange={setSorting}
        />
      </div>
    </div>
  );
}
