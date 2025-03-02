'use client';

import { DataTable } from '@/components/ui/Charts/DataTable';
import { PricesColumns } from '../Prices/PricesColumns';
import { useMarketData } from '@/context/MarketDataContext';
import { Loader2 } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { toast } from '@/components/ui/Toasts/use-toast';

export default function FavoritePrices() {
  const { priceData, isLoading, updateFavorite } = useMarketData();
  const { user } = usePrivy();
  const [localFavorites, setLocalFavorites] = useState(priceData.filter(p => p.isFavorite));

  // Update local state when context data changes
  useEffect(() => {
    setLocalFavorites(priceData.filter(p => p.isFavorite));
  }, [priceData]);

  const handleFavoriteUpdate = async (eventId: string, isFavorite: boolean, row: any) => {
    try {
      if (!user?.id) {
        toast({ title: 'Authentication Required', description: 'Please sign in to update favorites', variant: 'destructive' });
        return;
      }

      // Optimistic update
      setLocalFavorites(prev => 
        isFavorite 
          ? [...prev, { ...priceData.find(p => p.event_id === eventId), isFavorite: true }]
          : prev.filter(p => p.event_id !== eventId)
      );

      await updateFavorite({
        marketId: eventId,
        isFavorite
      });

    //   toast({
    //     title: isFavorite ? 'Added to favorites' : 'Removed from favorites',
    //     description: row.original.market,
    //     variant: 'default',
    //     duration: 3000
    //   });

    } catch (error) {
      console.error('Error updating favorite:', error);
      // Revert on error
      setLocalFavorites(priceData.filter(p => p.isFavorite));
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
          columns={PricesColumns(handleFavoriteUpdate)}
          data={localFavorites}
          sorting={[]}
          onSortingChange={() => {}}
        />
      ) : (
        <p className="text-gray-500">You haven't favorited any prices yet.</p>
      )}
    </div>
  );
} 