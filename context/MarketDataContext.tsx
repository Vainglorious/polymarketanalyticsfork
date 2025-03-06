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
    pageSize: number;
  };
}

interface FavoriteParams {
  marketId?: string;
  priceId?: string;
  traderId?: string;
  tagName?: string;
  creatorId?: string;
  isFavorite: boolean;
}

export function useMarketData() {
  const { user, getAccessToken, ready } = usePrivy();
  const queryClient = useQueryClient();

  const { mutateAsync: updateFavorite, isPending: isUpdatingFavorite } = useMutation({
    mutationFn: async ({ marketId, priceId, traderId, tagName, creatorId, isFavorite }: FavoriteParams) => {
      let endpoint = '';
      let id = '';
      let idField = '';

      if (marketId) {
        endpoint = '/api/favorites/markets';
        id = marketId;
        idField = 'marketId';
      } else if (priceId) {
        endpoint = '/api/favorites/prices';
        id = priceId;
        idField = 'priceId';
      } else if (traderId) {
        endpoint = '/api/favorites/traders';
        id = traderId;
        idField = 'traderId';
      } else if (tagName) {
        endpoint = '/api/favorites/tags';
        id = tagName;
        idField = 'tagName';
      } else if (creatorId) {
        endpoint = '/api/favorites/creators';
        id = creatorId;
        idField = 'creatorId';
      } else {
        throw new Error('No valid ID provided for favorite operation');
      }

      const token = await getAccessToken();
      
      const response = await fetch(endpoint, {
        method: isFavorite ? 'POST' : 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: user?.id,
          [idField]: id
        })
      });
      if (!response.ok) throw new Error('Failed to update favorite');
      return response.json();
    },
    onMutate: async (variables) => {
      // Only cancel queries that are actually affected
      const queriesToCancel = [];
      if (variables.traderId) queriesToCancel.push(['traderPnl']);
      if (variables.marketId) queriesToCancel.push(['marketData', user?.id]);
      if (variables.priceId) queriesToCancel.push(['priceData', user?.id]);
      if (variables.tagName) queriesToCancel.push(['tagData', user?.id]);
      if (variables.creatorId) queriesToCancel.push(['creatorData', user?.id]);
      
      await Promise.all(queriesToCancel.map(queryKey => 
        queryClient.cancelQueries({ queryKey })
      ));

      // Optimistically update only the affected query
      if (variables.traderId) {
        queryClient.setQueryData(['traderPnl'], (old: any[] | undefined) => {
          if (!old) return old;
          
          // Find the index of the trader to update
          const index = old.findIndex(t => t.trader === variables.traderId);
          if (index === -1) return old;
          
          // Create a new array with only the updated trader
          const newData = [...old];
          newData[index] = { ...newData[index], isFavorite: variables.isFavorite };
          return newData;
        });
      }

      if (variables.marketId) {
        queryClient.setQueryData(['marketData', user?.id], (old: any[]) => 
          old?.map(market => 
            market.event_id === variables.marketId 
              ? { ...market, isFavorite: variables.isFavorite } 
              : market
          )
        );
      }

      if (variables.priceId) {
        queryClient.setQueryData(['priceData', user?.id], (old: any[]) => 
          old?.map(price => 
            price.event_id === variables.priceId 
              ? { ...price, isFavorite: variables.isFavorite } 
              : price
          )
        );
      }

      if (variables.tagName) {
        queryClient.setQueryData(['tagData', user?.id], (old: any[]) => 
          old?.map(tag => 
            tag.name === variables.tagName 
              ? { ...tag, isFavorite: variables.isFavorite } 
              : tag
          )
        );
      }

      if (variables.creatorId) {
        queryClient.setQueryData(['creatorData', user?.id], (old: any[]) => 
          old?.map(creator => 
            creator.creator_id === variables.creatorId 
              ? { ...creator, isFavorite: variables.isFavorite } 
              : creator
          )
        );
      }

      return { previousTraders: variables.traderId ? queryClient.getQueryData(['traderPnl']) : undefined };
    },
    onError: (error, variables, context) => {
      if (variables.traderId && context?.previousTraders) {
        queryClient.setQueryData(['traderPnl'], context.previousTraders);
      }
      if (variables.marketId && context?.previousMarkets) {
        queryClient.setQueryData(['marketData', user?.id], context.previousMarkets);
      }
      if (variables.priceId && context?.previousPrices) {
        queryClient.setQueryData(['priceData', user?.id], context.previousPrices);
      }
      if (variables.tagName && context?.previousTags) {
        queryClient.setQueryData(['tagData', user?.id], context.previousTags);
      }
      if (variables.creatorId && context?.previousCreators) {
        queryClient.setQueryData(['creatorData', user?.id], context.previousCreators);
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
      const type = variables.marketId ? 'Market' : 
                  variables.priceId ? 'Price' :
                  variables.traderId ? 'Trader' :
                  variables.tagName ? 'Tag' :
                  'Creator';
      toast({
        title: variables.isFavorite ? 'Added to favorites' : 'Removed from favorites',
        description: `${type} updated`,
        variant: 'default',
        duration: 3000
      });
    },
    onSettled: () => {
      // Only invalidate the affected queries
      queryClient.invalidateQueries({ queryKey: ['traderPnl'] });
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
          filters: {
            ...filters,
            pageSize: filters.pageSize || 10 
          }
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
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}) // Add empty body to ensure valid JSON
        }),
        user?.id ? fetch(`/api/favorites/markets?userId=${user.id}`, {
          method: 'GET',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }) : null
      ]);

      if (!marketsRes.ok) {
        throw new Error(`Failed to fetch market data: ${marketsRes.statusText}`);
      }
      
      const marketData = await marketsRes.json();
      let favorites: any[] = [];
      
      if (favoritesRes) {
        if (!favoritesRes.ok) {
          console.error('Failed to fetch favorites:', favoritesRes.statusText);
        } else {
          favorites = await favoritesRes.json();
        }
      }
      
      // Add null check for marketData.data
      if (!Array.isArray(marketData.data)) {
        console.error('Invalid market data format:', marketData);
        return [];
      }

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
      
      // Add error handling for favorites response
      if (favoritesRes && !favoritesRes.ok) {
        console.error('Failed to fetch favorite prices:', favoritesRes.statusText);
        return [];
      }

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
    staleTime: 1000 * 60 * 2, 
  });

  const priceQuery = useQuery({
    queryKey: ['priceData', user?.id],
    queryFn: fetchPriceData,
    staleTime: 1000 * 60 * 2, 
    retry: 2 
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

  const fetchMarketDetails = async (eventId: string) => {
    const response = await fetch('/api/markets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '', eventId })
    });
    if (!response.ok) throw new Error('Failed to fetch market details');
    return response.json();
  };

  const fetchMarketPositions = async (eventId: string, trader: string | null) => {
    const response = await fetch('/api/markets-positions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_id: eventId, trader })
    });
    if (!response.ok) throw new Error('Failed to fetch market positions');
    return response.json();
  };

  const fetchMarketHolders = async (eventId: string) => {
    const response = await fetch('/api/markets-holders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_id: eventId })
    });
    if (!response.ok) throw new Error('Failed to fetch market holders');
    return response.json();
  };

  const fetchMarketPrices = async (eventId: string) => {
    const response = await fetch('/api/markets-prices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_id: eventId })
    });
    if (!response.ok) throw new Error('Failed to fetch market prices');
    return response.json();
  };

  const fetchCurrentPrices = async (eventId: string) => {
    const response = await fetch('/api/prices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_id: eventId })
    });
    if (!response.ok) throw new Error('Failed to fetch current prices');
    return response.json();
  };

  const marketDetailsQuery = (eventId: string) => useQuery({
    queryKey: ['marketDetails', eventId],
    queryFn: () => fetchMarketDetails(eventId),
    enabled: !!eventId
  });

  const marketPositionsQuery = (eventId: string, trader: string | null) => useQuery({
    queryKey: ['marketPositions', eventId, trader],
    queryFn: () => fetchMarketPositions(eventId, trader),
    enabled: !!eventId
  });

  const marketHoldersQuery = (eventId: string) => useQuery({
    queryKey: ['marketHolders', eventId],
    queryFn: () => fetchMarketHolders(eventId),
    enabled: !!eventId
  });

  const marketPricesQuery = (eventId: string) => useQuery({
    queryKey: ['marketPrices', eventId],
    queryFn: () => fetchMarketPrices(eventId),
    enabled: !!eventId
  });

  const currentPricesQuery = (eventId: string) => useQuery({
    queryKey: ['currentPrices', eventId],
    queryFn: () => fetchCurrentPrices(eventId),
    enabled: !!eventId
  });

  const fetchCreatorMarketStats = async (creator: string) => {
    const response = await fetch('/api/markets-dashboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creator })
    });
    if (!response.ok) throw new Error('Failed to fetch creator market stats');
    return response.json();
  };

  const fetchCreatorPositions = async (creator: string) => {
    const response = await fetch('/api/markets-positions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creator })
    });
    if (!response.ok) throw new Error('Failed to fetch creator positions');
    return response.json();
  };

  const creatorMarketStatsQuery = (creator: string) => useQuery({
    queryKey: ['creatorMarketStats', creator],
    queryFn: () => fetchCreatorMarketStats(creator),
    enabled: !!creator,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });

  const creatorPositionsQuery = (creator: string) => useQuery({
    queryKey: ['creatorPositions', creator],
    queryFn: () => fetchCreatorPositions(creator),
    enabled: !!creator,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });

  const fetchOverallStats = async () => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/overall-counts`, {
      next: { revalidate: 3600 }
    });
    if (!response.ok) throw new Error('Failed to fetch overall stats');
    return response.json();
  };

  const overallStatsQuery = useQuery({
    queryKey: ['overallStats'],
    queryFn: fetchOverallStats,
    staleTime: 1000 * 60 * 60, // 1 hour
    retry: 1
  });

  const fetchTagPositions = async (tag: string) => {
    const response = await fetch('/api/markets-positions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tag })
    });
    if (!response.ok) throw new Error('Failed to fetch tag positions');
    const data = await response.json();
    return data.data || []; // Ensure we return an array
  };

  const tagPositionsQuery = (tag: string) => useQuery({
    queryKey: ['tagPositions', tag],
    queryFn: () => fetchTagPositions(tag),
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!tag,
    retry: 1
  });

  const fetchTraderData = async (search?: string, sorting?: { id: string; desc: boolean }) => {
    try {
      const token = await getAccessToken();
      
      const [tradersRes, favoritesRes] = await Promise.all([
        fetch('/api/traders-dashboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            !search && !sorting?.id && !sorting?.desc 
              ? {} 
              : {
                  searchQuery: search || undefined,
                  sortColumn: sorting?.id || undefined,
                  sortDirection: sorting?.desc ? 'DESC' : 'ASC'
                }
          )
        }),
        user?.id ? fetch(`/api/favorites/traders?userId=${user.id}`, {
          method: 'GET',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }) : Promise.resolve(null)
      ]);

      if (!tradersRes.ok) {
        throw new Error(`Failed to fetch trader data: ${tradersRes.statusText}`);
      }

      const traderData = await tradersRes.json();
      const favorites = favoritesRes ? await favoritesRes.json() : [];

      if (!traderData?.data || !Array.isArray(traderData.data)) {
        console.error('Invalid trader data format:', traderData);
        return [];
      }

      // Pre-process favorites into a Set for O(1) lookups
      const favoriteSet = new Set<string>();
      for (const fav of favorites) {
        if (fav.traderId) {
          favoriteSet.add(fav.traderId);
        }
      }

      // Process traders in a single pass
      const result = new Array(traderData.data.length);
      for (let i = 0; i < traderData.data.length; i++) {
        const trader = traderData.data[i];
        result[i] = {
          ...trader,
          isFavorite: favoriteSet.has(trader.trader)
        };
      }

      return result;
    } catch (error) {
      console.error('Error in fetchTraderData:', error);
      return [];
    }
  };

  const traderPnlQuery = (search?: string, sorting?: { id: string; desc: boolean }) => useQuery({
    queryKey: ['traderPnl', search, sorting],
    queryFn: () => fetchTraderData(search, sorting),
    staleTime: 1000 * 60 * 5,
    retry: 1,
    enabled: ready
  });
  
  const fetchTraderDetails = async (traderId: string) => {
    const response = await fetch('/api/traders-dashboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trader_id: traderId })
    });
    if (!response.ok) throw new Error('Failed to fetch trader details');
    return response.json();
  };

  const fetchTraderPositions = async (traderId: string) => {
    const response = await fetch('/api/traders-positions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trader_id: traderId })
    });
    if (!response.ok) throw new Error('Failed to fetch trader positions');
    return response.json();
  };

  const fetchTraderPnlHistory = async (traderId: string, eventTitle: string | null) => {
    const response = await fetch('/api/traders-pnl-history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trader_id: traderId,
        event_title: eventTitle
      })
    });
    if (!response.ok) throw new Error('Failed to fetch trader PnL history');
    return response.json();
  };

  const fetchTraderPositionsHistory = async (traderId: string, eventTitle: string | null) => {
    const response = await fetch('/api/traders-positions-history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trader_id: traderId,
        event_title: eventTitle
      })
    });
    if (!response.ok) throw new Error('Failed to fetch trader positions history');
    return response.json();
  };

  const traderDetailsQuery = (traderId: string) => useQuery({
    queryKey: ['traderDetails', traderId],
    queryFn: () => fetchTraderDetails(traderId),
    enabled: !!traderId,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });

  const traderPositionsQuery = (traderId: string) => useQuery({
    queryKey: ['traderPositions', traderId],
    queryFn: () => fetchTraderPositions(traderId),
    enabled: !!traderId,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });

  const traderPnlHistoryQuery = (traderId: string, eventTitle: string | null) => useQuery({
    queryKey: ['traderPnlHistory', traderId, eventTitle],
    queryFn: () => fetchTraderPnlHistory(traderId, eventTitle),
    enabled: !!traderId,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });

  const traderPositionsHistoryQuery = (traderId: string, eventTitle: string | null) => useQuery({
    queryKey: ['traderPositionsHistory', traderId, eventTitle],
    queryFn: () => fetchTraderPositionsHistory(traderId, eventTitle),
    enabled: !!traderId,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });

  return {
    marketData: marketQuery.data || [],
    priceData: priceQuery.data || [],
    traderData: traderPnlQuery('').data || [],
    isLoading: marketQuery.isLoading || priceQuery.isLoading,
    isError: marketQuery.isError || priceQuery.isError,
    refreshData,
    isUpdatingFavorite,
    updateFavorite,
    savedViews: savedViewsQuery.data || [],
    isSavingView,
    saveMarketView,
    deleteMarketView,
    marketDetailsQuery,
    marketPositionsQuery,
    marketHoldersQuery,
    marketPricesQuery,
    currentPricesQuery,
    creatorMarketStatsQuery,
    creatorPositionsQuery,
    overallStatsQuery,
    tagPositionsQuery,
    traderPnlQuery,
    traderDetailsQuery,
    traderPositionsQuery,
    traderPnlHistoryQuery,
    traderPositionsHistoryQuery
    };
} 