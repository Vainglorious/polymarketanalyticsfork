'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePrivy } from '@privy-io/react-auth';
import { MarketStats, PriceData } from '@/utils/types';
import { toast } from '@/components/ui/Toasts/use-toast';

interface SavedView {
  id: number;
  name: string;
  filters: {
    searchQuery: string;
    selectedStatuses: string[];
    selectedCategories: string[];
    sorting: { id: string; desc: boolean }[];
  };
}

export function useMarketData() {
  const { user, getAccessToken } = usePrivy();
  const queryClient = useQueryClient();

  const { mutateAsync: updateFavorite, isPending: isUpdatingFavorite } = useMutation({
    mutationFn: async ({ marketId, priceId, isFavorite }: { 
      marketId?: string, 
      priceId?: string, 
      isFavorite: boolean 
    }) => {
      const endpoint = marketId ? '/api/favorites/markets' : '/api/favorites/prices';
      const id = marketId || priceId;
      const token = await getAccessToken();
      
      const response = await fetch(endpoint, {
        method: isFavorite ? 'POST' : 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: user?.id,
          [marketId ? 'marketId' : 'priceId']: id
        })
      });
      if (!response.ok) throw new Error('Failed to update favorite');
      return response.json();
    },
    onMutate: async (variables) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['marketData', user?.id] });
      await queryClient.cancelQueries({ queryKey: ['priceData', user?.id] });

      // Snapshot the previous value
      const previousMarkets = queryClient.getQueryData<MarketStats[]>(['marketData', user?.id]);
      const previousPrices = queryClient.getQueryData<PriceData[]>(['priceData', user?.id]);

      // Optimistically update the data
      if (variables.marketId && previousMarkets) {
        queryClient.setQueryData<MarketStats[]>(['marketData', user?.id], (old) => 
          old?.map(market => 
            market.event_id === variables.marketId 
              ? { ...market, isFavorite: variables.isFavorite } 
              : market
          )
        );
      }

      if (variables.priceId && previousPrices) {
        queryClient.setQueryData<PriceData[]>(['priceData', user?.id], (old) => 
          old?.map(price => 
            price.event_id === variables.priceId 
              ? { ...price, isFavorite: variables.isFavorite } 
              : price
          )
        );
      }

      return { previousMarkets, previousPrices };
    },
    onError: (error, variables, context) => {
      // Rollback to previous state on error
      if (context?.previousMarkets) {
        queryClient.setQueryData(['marketData', user?.id], context.previousMarkets);
      }
      if (context?.previousPrices) {
        queryClient.setQueryData(['priceData', user?.id], context.previousPrices);
      }
      
      console.error('Error updating favorite:', error);
      toast({
        title: 'Error',
        description: 'Failed to update favorite',
        variant: 'destructive',
        duration: 3000
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      toast({
        title: variables.isFavorite ? 'Added to favorites' : 'Removed from favorites',
        description: variables.marketId ? 'Market updated' : 'Price updated',
        variant: 'default',
        duration: 3000
      });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['marketData', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['priceData', user?.id] });
    }
  });

  const { mutateAsync: saveMarketView, isPending: isSavingView } = useMutation({
    mutationFn: async ({ name, filters }: { name: string; filters: any }) => {
      const token = await getAccessToken();
      const response = await fetch('/api/favorites/market-views', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: user?.id,
          name,
          filters
        })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save view');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedViews', user?.id] });
      toast({
        title: 'View saved',
        description: 'Your market view has been saved',
        variant: 'default',
        duration: 3000
      });
    },
    onError: (error: Error) => {
      toast({
        title: error.message.includes('already exists') ? 'Duplicate View Name' : 'Error',
        description: error.message.includes('already exists') 
          ? 'A view with this name already exists. Please choose a different name.' 
          : 'Failed to save market view',
        variant: 'destructive',
        duration: 3000
      });
    }
  });

  const { mutateAsync: deleteMarketView } = useMutation({
    mutationFn: async (viewId: number) => {
      const token = await getAccessToken();
      const response = await fetch('/api/favorites/market-views', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          viewId: viewId
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete view');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedViews', user?.id] });
      toast({
        title: 'View deleted successfully',
        variant: 'default',
        duration: 3000
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error deleting view',
        description: error.message,
        variant: 'destructive',
        duration: 3000
      });
    }
  });

  const fetchMarketData = async () => {
    try {
      const token = await getAccessToken();
      const [marketsRes, favoritesRes] = await Promise.all([
        fetch('/api/markets-dashboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        }),
        user?.id ? fetch(`/api/favorites/markets?userId=${user.id}`, {
          method: 'GET',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }) : null
      ]);

      if (!marketsRes.ok) throw new Error('Failed to fetch market data');
      
      const marketData = await marketsRes.json();
      const favorites = favoritesRes ? await favoritesRes.json() : [];
      
      return marketData.data?.map((market: MarketStats) => ({
        ...market,
        isFavorite: favorites.some((fav: { marketId: string }) => fav.marketId?.toString() === String(market.event_id))
      })) || [];
    } catch (error) {
      console.error('Error fetching market data:', error);
      return [];
    }
  };

  const fetchPriceData = async () => {
    try {
      const token = await getAccessToken();
      const [pricesRes, favoritesRes] = await Promise.all([
        fetch('/api/prices', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        }),
        user?.id ? fetch(`/api/favorites/prices?userId=${user.id}`, {
          method: 'GET',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }) : null
      ]);

      if (!pricesRes.ok) throw new Error('Failed to fetch price data');
      
      const priceData = await pricesRes.json();
      const favorites = favoritesRes ? await favoritesRes.json() : [];
    

      const uniqueMarkets = new Map<string, PriceData>();
      
      priceData.data?.forEach((price: PriceData) => {
        const isFav = favorites.some((fav: { priceId: string }) => fav.priceId?.toString() === String(price.event_id));
        const processedPrice = {
          ...price,
          event_id: String(price.event_id),
          isFavorite: isFav
        };
        
        if (!uniqueMarkets.has(price.market)) {
          uniqueMarkets.set(price.market, processedPrice);
        }
      });

      return Array.from(uniqueMarkets.values());
    } catch (error) {
      console.error('Error fetching price data:', error);
      return [];
    }
  };

  const fetchSavedViews = async () => {
    try {
      const token = await getAccessToken();
      const response = await fetch(`/api/favorites/market-views?userId=${user?.id}`, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch saved views');
      return await response.json();
    } catch (error) {
      console.error('Error fetching saved views:', error);
      return [];
    }
  };

  const marketQuery = useQuery({
    queryKey: ['marketData', user?.id],
    queryFn: fetchMarketData,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    retry: 1 // Only retry once on failure
  });

  const priceQuery = useQuery({
    queryKey: ['priceData', user?.id],
    queryFn: fetchPriceData,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    retry: 1 // Only retry once on failure
  });

  const savedViewsQuery = useQuery<SavedView[]>({
    queryKey: ['savedViews', user?.id],
    queryFn: fetchSavedViews,
    enabled: !!user?.id
  });

  const refreshData = () => {
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: ['marketData', user?.id] }),
      queryClient.invalidateQueries({ queryKey: ['priceData', user?.id] })
    ]);
  };


  return {
    marketData: marketQuery.data || [],
    priceData: priceQuery.data || [],
    isLoading: marketQuery.isLoading || priceQuery.isLoading,
    isError: marketQuery.isError || priceQuery.isError,
    refreshData,
    isUpdatingFavorite,
    updateFavorite,
    savedViews: savedViewsQuery.data || [],
    isSavingView,
    saveMarketView,
    deleteMarketView
  };
} 