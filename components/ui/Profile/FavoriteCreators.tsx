'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { CreatorColumns } from '../Creators/DashboardColumns';
import React from 'react';
import { CreatorData } from '@/utils/types';


interface FavoriteCreatorsProps {
  creators: CreatorData[];
}

export function FavoriteCreators({ creators }: FavoriteCreatorsProps) {
  const favorites = creators.filter(creator => creator.isFavorite);

  if (favorites.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-primary flex items-center gap-2 mb-2">
        Favorite Creators
      </h2>
      <div className="p-6 rounded-lg w-full">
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