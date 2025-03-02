'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '../Markets/DashboardColumns';
import { useMarketData } from '@/context/MarketDataContext';
import { Loader2 } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { toast } from '@/components/ui/Toasts/use-toast';
import { MarketStats } from '@/lib/utils';

export default function FavoritesMarkets() {
  const { marketData, isLoading } = useMarketData();  
  const favorites = marketData.filter((m: MarketStats) => m.isFavorite);


  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
      </div>
    );
  }

  return (
    <div className="p-6 rounded-lg">
      {favorites.length > 0 ? (
        <DataTable
          columns={DashboardColumns()}
          data={favorites}
          sorting={[]}
          onSortingChange={() => {}}
        />
      ) : (
        <p className="text-gray-500">You haven't favorited any markets yet.</p>
      )}
    </div>
  );
} 