'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '../Markets/DashboardColumns';
import { useMarketData } from '@/context/MarketDataContext';
import { Loader2 } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { toast } from '@/components/ui/Toasts/use-toast';

export default function FavoritesMarkets() {
  const { marketData, isLoading, updateFavorite } = useMarketData();
  const { user } = usePrivy();
  const [localFavorites, setLocalFavorites] = useState(marketData.filter(m => m.isFavorite));

  // Update local state when context data changes
  useEffect(() => {
    setLocalFavorites(marketData.filter(m => m.isFavorite));
  }, [marketData]);

  const handleFavoriteUpdate = async (eventId: string, isFavorite: boolean, row: any) => {
    try {
      if (!user?.id) {
        toast({ title: 'Authentication Required', description: 'Please sign in to update favorites', variant: 'destructive' });
        return;
      }

      // Optimistic update
      setLocalFavorites(prev => 
        isFavorite 
          ? [...prev, { ...marketData.find(m => m.event_id === eventId), isFavorite: true }]
          : prev.filter(m => m.event_id !== eventId)
      );

      await updateFavorite({
        marketId: eventId,
        isFavorite
      });

      // toast({
      //   title: isFavorite ? 'Added to favorites' : 'Removed from favorites',
      //   description: row.original.title,
      //   variant: 'default',
      //   duration: 3000
      // });

    } catch (error) {
      console.error('Error updating favorite:', error);
      // Revert on error
      setLocalFavorites(marketData.filter(m => m.isFavorite));
      toast({ 
        title: 'Update Failed', 
        description: 'Could not update favorite status', 
        variant: 'destructive',
        duration: 3000
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
      </div>
    );
  }

  return (
    <div className="p-6 rounded-lg">
      {localFavorites.length > 0 ? (
        <DataTable
          columns={DashboardColumns(handleFavoriteUpdate)}
          data={localFavorites}
          sorting={[]}
          onSortingChange={() => {}}
        />
      ) : (
        <p className="text-gray-500">You haven't favorited any markets yet.</p>
      )}
    </div>
  );
} 