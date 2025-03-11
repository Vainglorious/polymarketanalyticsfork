'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { CreatorColumns } from '../Creators/DashboardColumns';
import React from 'react';
import { CreatorData } from '@/utils/types';

interface FavoriteCreatorsProps {
  creators: CreatorData[];
}

export function FavoriteCreators({ creators }: FavoriteCreatorsProps) {
  const favorites = creators.filter((creator) => creator.isFavorite);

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
          sorting={[]}
          onSortingChange={() => {}}
        />
      </div>
    </div>
  );
}
