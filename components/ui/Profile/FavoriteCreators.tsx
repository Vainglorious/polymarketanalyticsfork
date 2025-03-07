'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { CreatorColumns } from '../Creators/DashboardColumns';
import { useMarketData } from '@/context/MarketDataContext';
import { Loader2 } from 'lucide-react';
import React from 'react';

interface CreatorData {
  creator_name: string;
  market_count: number;
  total_volume: number;
  isFavorite?: boolean;
}

export function FavoriteCreators() {
  const { creatorDataQuery, isLoading } = useMarketData();
  const { data: creatorData } = creatorDataQuery();
  const favorites = (creatorData as CreatorData[])?.filter(creator => creator.isFavorite) || [];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
      </div>
    );
  }

  return (
    <div className="p-6 rounded-lg w-full">
      {favorites.length > 0 ? (
        <DataTable<CreatorData, any>
          columns={CreatorColumns}
          data={favorites}
          sorting={[]}
          onSortingChange={() => {}}
        />
      ) : (
        <p className="text-gray-500">You haven't favorited any creators yet.</p>
      )}
    </div>
  );
} 