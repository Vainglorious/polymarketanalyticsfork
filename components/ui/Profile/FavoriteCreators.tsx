'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { CreatorColumns } from '../Creators/DashboardColumns';
import React, { useState } from 'react';
import { CreatorData } from '@/utils/types';
import { SortingState } from '@tanstack/react-table';

interface FavoriteCreatorsProps {
  creators: CreatorData[];
}

export function FavoriteCreators({ creators }: FavoriteCreatorsProps) {
  const favorites = creators.filter((creator) => creator.isFavorite);
  const [sorting, setSorting] = useState<SortingState>([]);

  if (favorites.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-black flex items-center gap-2 pt-4 pb-1">
        Favorite Creators
      </h2>
      <div className="py-6 pr-6 rounded-lg w-full">
        <DataTable<CreatorData, any>
          columns={CreatorColumns}
          data={favorites}
          sorting={sorting}
          onSortingChange={setSorting}
        />
      </div>
    </div>
  );
}
