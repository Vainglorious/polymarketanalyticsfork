'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePrivy } from '@privy-io/react-auth';
import {
  MarketStats,
  PriceData,
  FavoriteParams,
  SavedMarketView,
  SavedCombinedMarketView,
  SavedTraderView,
  MarketSummaryData
} from '@/utils/types';
import { toast } from '@/components/ui/Toasts/use-toast';

export function usePolymarketData() {
  const { user, getAccessToken, ready } = usePrivy();
  const queryClient = useQueryClient();

  // Helper function for fetching with retry logic for rate limiting
  const fetchWithRetry = async (
    url: string,
    options: RequestInit,
    errorMsg: string,
    maxRetries = 3,
    initialDelay = 1000
  ): Promise<Response> => {
    let retries = 0;
    let delay = initialDelay;
    let response: Response | null = null;

    while (retries <= maxRetries) {
      try {
        response = await fetch(url, options);

        // Success or not a rate limiting issue
        if (response.ok || response.status !== 429) {
          return response;
        }

        // If we get a 429, increment retry counter
        retries++;

        if (retries <= maxRetries) {
          console.log(
            `Rate limited (${url}), retrying in ${delay}ms... (Attempt ${retries}/${maxRetries})`
          );
          // Wait before retrying
          await new Promise((resolve) => setTimeout(resolve, delay));
          // Exponential backoff
          delay *= 2;
        }
      } catch (error) {
        console.error(`Network error (${url}):`, error);
        retries++;
        if (retries <= maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, delay));
          delay *= 2;
        } else {
          throw new Error(
            `Network request failed after ${maxRetries} attempts: ${errorMsg}`
          );
        }
      }
    }

    // If we've exhausted all retries and still have an error
    if (!response || !response.ok) {
      const errorData = response ? await response.json().catch(() => ({})) : {};
      throw new Error(
        `${errorMsg}: ${response ? response.statusText : 'No response'} ${
          errorData.message ? `- ${errorData.message}` : ''
        }`
      );
    }

    return response;
  };

  const { mutateAsync: updateFavorite, isPending: isUpdatingFavorite } =
    useMutation({
      mutationFn: async ({
        marketId,
        priceId,
        traderId,
        tagName,
        creatorId,
        isFavorite
      }: FavoriteParams) => {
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
            Authorization: `Bearer ${token}`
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
        if (variables.traderId) {
          queriesToCancel.push(['traderPnl']);
          queriesToCancel.push(['tradersByTag']);
        }
        if (variables.marketId) queriesToCancel.push(['marketData', user?.id]);
        if (variables.priceId) {
          queriesToCancel.push(['priceData', user?.id]);
          // Also cancel any currentPrices queries
          const queryCache = queryClient.getQueryCache();
          const currentPricesQueries = queryCache.findAll({
            queryKey: ['currentPrices']
          });
          currentPricesQueries.forEach((query) => {
            queriesToCancel.push(query.queryKey);
          });
        }
        if (variables.tagName) queriesToCancel.push(['tagData', user?.id]);
        if (variables.creatorId)
          queriesToCancel.push(['creatorData', user?.id]);

        await Promise.all(
          queriesToCancel.map((queryKey) =>
            queryClient.cancelQueries({ queryKey })
          )
        );

        // Store previous data for rollback
        const previousData: Record<string, any> = {};

        // For trader data
        if (variables.traderId) {
          const queryCache = queryClient.getQueryCache();
          const traderQueries = queryCache.findAll({
            queryKey: ['traderPnl']
          });

          traderQueries.forEach((query) => {
            const key = JSON.stringify(query.queryKey);
            previousData[key] = queryClient.getQueryData(query.queryKey);
          });

          // Update all trader queries
          traderQueries.forEach((query) => {
            queryClient.setQueryData(
              query.queryKey,
              (old: any[] | undefined) => {
                if (!old) return old;
                const index = old.findIndex(
                  (t) => t.trader === variables.traderId
                );
                if (index === -1) return old;
                const newData = [...old];
                newData[index] = {
                  ...newData[index],
                  isFavorite: variables.isFavorite
                };
                return newData;
              }
            );
          });

          // Also update tradersByTag queries
          const tradersByTagQueries = queryCache.findAll({
            queryKey: ['tradersByTag']
          });

          // Store category data for rollback
          tradersByTagQueries.forEach((query) => {
            const key = JSON.stringify(query.queryKey);
            previousData[key] = queryClient.getQueryData(query.queryKey);
          });

          // Update all category queries
          tradersByTagQueries.forEach((query) => {
            queryClient.setQueryData(query.queryKey, (old: any) => {
              if (!old || !old.data || !Array.isArray(old.data)) return old;

              const newData = {
                ...old,
                data: old.data.map((trader: any) =>
                  trader.trader === variables.traderId
                    ? { ...trader, isFavorite: variables.isFavorite }
                    : trader
                )
              };
              return newData;
            });
          });
        }

        // For market data
        if (variables.marketId) {
          previousData['marketData'] = queryClient.getQueryData([
            'marketData',
            user?.id
          ]);

          queryClient.setQueryData(['marketData', user?.id], (old: any[]) =>
            old?.map((market) =>
              market.event_id === variables.marketId
                ? { ...market, isFavorite: variables.isFavorite }
                : market
            )
          );
        }

        // For price data
        if (variables.priceId) {
          previousData['priceData'] = queryClient.getQueryData([
            'priceData',
            user?.id
          ]);

          queryClient.setQueryData(['priceData', user?.id], (old: any[]) =>
            old?.map((price) =>
              price.token_id === variables.priceId
                ? { ...price, isFavorite: variables.isFavorite }
                : price
            )
          );

          // Also update any currentPrices queries
          const queryCache = queryClient.getQueryCache();
          const currentPricesQueries = queryCache.findAll({
            queryKey: ['currentPrices']
          });

          // Store current prices data for rollback
          currentPricesQueries.forEach((query) => {
            const key = JSON.stringify(query.queryKey);
            previousData[key] = queryClient.getQueryData(query.queryKey);
          });

          // Update all currentPrices queries
          currentPricesQueries.forEach((query) => {
            queryClient.setQueryData(query.queryKey, (old: any) => {
              if (!old || !old.data) return old;
              return {
                ...old,
                data: old.data.map((price: any) =>
                  price.token_id === variables.priceId
                    ? { ...price, isFavorite: variables.isFavorite }
                    : price
                )
              };
            });
          });
        }

        // For tag data
        if (variables.tagName) {
          previousData['tagData'] = queryClient.getQueryData([
            'tagData',
            user?.id
          ]);

          queryClient.setQueryData(['tagData', user?.id], (old: any[]) =>
            old?.map((tag) =>
              tag.tag === variables.tagName
                ? { ...tag, isFavorite: variables.isFavorite }
                : tag
            )
          );
        }

        // For creator data
        if (variables.creatorId) {
          previousData['creatorData'] = queryClient.getQueryData([
            'creatorData',
            user?.id
          ]);

          const queryCache = queryClient.getQueryCache();
          const creatorQueries = queryCache.findAll({
            queryKey: ['creatorData']
          });

          // Store creator queries data for rollback
          creatorQueries.forEach((query) => {
            const key = JSON.stringify(query.queryKey);
            previousData[key] = queryClient.getQueryData(query.queryKey);
          });

          // Optimistically update all queries
          creatorQueries.forEach((query) => {
            const queryKey = query.queryKey;
            queryClient.setQueryData(queryKey, (old: any[] | undefined) => {
              if (!old) return old;
              return old.map((creator) =>
                creator.creator_name === variables.creatorId
                  ? { ...creator, isFavorite: variables.isFavorite }
                  : creator
              );
            });
          });
        }

        return { previousData };
      },
      onError: (error, variables, context) => {
        if (!context || !context.previousData) return;

        // Restore all previous data
        Object.entries(context.previousData).forEach(([key, value]) => {
          try {
            const queryKey = JSON.parse(key);
            queryClient.setQueryData(queryKey, value);
          } catch (e) {
            // Handle special keys that aren't JSON
            if (key === 'marketData') {
              queryClient.setQueryData(['marketData', user?.id], value);
            } else if (key === 'priceData') {
              queryClient.setQueryData(['priceData', user?.id], value);
            } else if (key === 'tagData') {
              queryClient.setQueryData(['tagData', user?.id], value);
            } else if (key === 'creatorData') {
              queryClient.setQueryData(['creatorData', user?.id], value);
            }
          }
        });

        console.error('Error updating favorite:', error);
        toast({
          title: 'Error',
          description: 'Failed to update favorite',
          variant: 'destructive',
          duration: 3000
        });
      },
      onSuccess: (_, variables) => {
        // Invalidate the favorites query
        queryClient.invalidateQueries({ queryKey: ['favorites'] });

        // Invalidate the specific data query based on the type of favorite
        if (variables.marketId) {
          queryClient.invalidateQueries({ queryKey: ['marketData', user?.id] });
        } else if (variables.priceId) {
          // Invalidate both priceData and any currentPrices queries
          queryClient.invalidateQueries({ queryKey: ['priceData', user?.id] });

          // Find and invalidate any currentPrices queries
          const queryCache = queryClient.getQueryCache();
          const currentPricesQueries = queryCache.findAll({
            queryKey: ['currentPrices']
          });

          currentPricesQueries.forEach((query) => {
            queryClient.invalidateQueries({ queryKey: query.queryKey });
          });
        } else if (variables.traderId) {
          // Invalidate traderPnl query
          queryClient.invalidateQueries({ queryKey: ['traderPnl'] });

          // Also invalidate tradersByTag queries for category view
          queryClient.invalidateQueries({ queryKey: ['tradersByTag'] });
        } else if (variables.tagName) {
          queryClient.invalidateQueries({ queryKey: ['tagData', user?.id] });
        } else if (variables.creatorId) {
          queryClient.invalidateQueries({
            queryKey: ['creatorData', user?.id]
          });
        }

        const type = variables.marketId
          ? 'Market'
          : variables.priceId
            ? 'Price'
            : variables.traderId
              ? 'Trader'
              : variables.tagName
                ? 'Tag'
                : 'Creator';
        toast({
          title: variables.isFavorite
            ? 'Added to favorites'
            : 'Removed from favorites',
          description: `${type} updated`,
          variant: 'default',
          duration: 3000
        });
      }
    });

  const { mutateAsync: saveMarketView, isPending: isSavingView } = useMutation({
    mutationFn: async ({
      name,
      filters
    }: {
      name: string;
      filters: SavedMarketView['filters'];
    }) => {
      const token = await getAccessToken();
      const response = await fetch('/api/favorites/market-views', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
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
        title: error.message.includes('already exists')
          ? 'Duplicate View Name'
          : 'Error',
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
          Authorization: `Bearer ${token}`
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

  const { mutateAsync: saveCombinedMarketView } = useMutation({
    mutationFn: async ({
      name,
      filters
    }: {
      name: string;
      filters: SavedCombinedMarketView['filters'];
    }) => {
      const token = await getAccessToken();
      const response = await fetch('/api/favorites/combined-market-views', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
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
      queryClient.invalidateQueries({
        queryKey: ['savedCombinedViews', user?.id]
      });
      toast({
        title: 'View saved successfully',
        description: 'Your combined market view has been saved.',
        duration: 3000
      });
    },
    onError: () => {
      toast({
        title: 'Failed to save view',
        description: 'There was an error saving your combined market view.',
        variant: 'destructive',
        duration: 3000
      });
    }
  });

  const { mutateAsync: deleteCombinedMarketView } = useMutation({
    mutationFn: async (viewId: number) => {
      const token = await getAccessToken();
      const response = await fetch('/api/favorites/combined-market-views', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ viewId })
      });
      if (!response.ok)
        throw new Error('Failed to delete combined market view');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedCombinedViews'] });
      toast({
        title: 'View deleted successfully',
        description: 'Your combined market view has been deleted.',
        duration: 3000
      });
    },
    onError: () => {
      toast({
        title: 'Failed to delete view',
        description: 'There was an error deleting your combined market view.',
        variant: 'destructive',
        duration: 3000
      });
    }
  });

  const fetchSavedViews = async () => {
    if (!user?.id || !ready) return [];
    const token = await getAccessToken();
    const response = await fetch(
      `/api/favorites/market-views?userId=${user.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    if (!response.ok) throw new Error('Failed to fetch saved views');
    const data = await response.json();
    return data as SavedMarketView[];
  };

  const savedViewsQuery = (enabled: boolean = false) =>
    useQuery({
      queryKey: ['savedViews', user?.id],
      queryFn: fetchSavedViews,
      enabled: !!user?.id && ready && enabled,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: 1,
      staleTime: 1000 * 60 * 15
    });

  const fetchSavedCombinedViews = async () => {
    if (!user?.id || !ready) return [];
    const token = await getAccessToken();
    const response = await fetch(
      `/api/favorites/combined-market-views?userId=${user.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    if (!response.ok) throw new Error('Failed to fetch saved combined views');
    const data = await response.json();
    return data as SavedCombinedMarketView[];
  };

  const savedCombinedViewsQuery = (enabled: boolean = false) =>
    useQuery({
      queryKey: ['savedCombinedViews', user?.id],
      queryFn: fetchSavedCombinedViews,
      enabled: !!user?.id && ready && enabled,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: 1,
      staleTime: 1000 * 60 * 15
    });

  const fetchMarketData = async () => {
    try {
      // Fetch public market data first
      const marketsRes = await fetch('/api/markets-dashboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      if (!marketsRes.ok) {
        throw new Error(
          `Failed to fetch market data: ${marketsRes.statusText}`
        );
      }

      const marketData = await marketsRes.json();
      let favorites: any[] = [];

      // Fetch favorites only if user is logged in and ready
      if (user?.id && ready) {
        try {
          const token = await getAccessToken(); // Get token only when needed
          const favoritesRes = await fetch(
            `/api/favorites/markets?userId=${user.id}`,
            {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              }
            }
          );

          if (favoritesRes && favoritesRes.ok) {
            favorites = await favoritesRes.json().catch((err) => {
              console.error('Failed to parse favorites response:', err);
              return [];
            });
          } else if (favoritesRes) {
            console.error(
              'Failed to fetch favorites:',
              favoritesRes.status,
              favoritesRes.statusText
            );
          }
        } catch (err) {
          console.error('Error fetching or parsing favorites:', err);
          // Continue without favorites if the fetch fails
        }
      }

      if (!Array.isArray(marketData.data)) {
        console.error('Invalid market data format:', marketData);
        return [];
      }

      return (
        marketData.data?.map((market: MarketStats) => ({
          ...market,
          isFavorite: favorites.some(
            (fav: { marketId: string }) =>
              fav.marketId?.toString() === String(market.event_id)
          )
        })) || []
      );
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
        user?.id
          ? fetch(`/api/favorites/prices?userId=${user.id}`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              }
            }).catch((err) => {
              console.error('Failed to fetch favorite prices:', err);
              return null;
            })
          : null
      ]);

      if (!pricesRes.ok) throw new Error('Failed to fetch price data');

      const priceData = await pricesRes.json();
      let favorites: any[] = [];

      if (favoritesRes && favoritesRes.ok) {
        favorites = await favoritesRes.json().catch((err) => {
          console.error('Failed to parse favorites response:', err);
          return [];
        });
      }

      // Process all prices and add isFavorite flag
      return (
        priceData.data?.map((price: PriceData) => {
          // Check if this price is favorited using token_id
          const isFav = favorites.some(
            (fav: { priceId: string }) =>
              fav.priceId?.toString() === price.token_id
          );

          return {
            ...price,
            event_id: String(price.event_id),
            isFavorite: isFav
          };
        }) || []
      );
    } catch (error) {
      console.error('Error fetching price data:', error);
      return [];
    }
  };

  const priceQuery = (enabled: boolean = false) =>
    useQuery({
      queryKey: ['priceData', user?.id],
      queryFn: fetchPriceData,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      enabled: enabled && ready, // Only enable if passed as true AND privy is ready
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const marketQuery = (enabled: boolean = false) =>
    useQuery({
      queryKey: ['marketData', user?.id],
      queryFn: fetchMarketData,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      enabled: enabled, // Remove dependency on 'ready'
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const fetchMarketPositions = async (
    eventId: string,
    trader: string | null
  ) => {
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
    try {
      const token = await getAccessToken();
      const [pricesRes, favoritesRes] = await Promise.all([
        fetch('/api/prices', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event_id: eventId })
        }),
        user?.id
          ? fetch(`/api/favorites/prices?userId=${user.id}`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              }
            }).catch((err) => {
              console.error('Failed to fetch favorite prices:', err);
              return null;
            })
          : null
      ]);

      if (!pricesRes.ok) throw new Error('Failed to fetch current prices');

      const priceData = await pricesRes.json();
      let favorites: any[] = [];

      if (favoritesRes && favoritesRes.ok) {
        favorites = await favoritesRes.json().catch((err) => {
          console.error('Failed to parse favorites response:', err);
          return [];
        });
      }

      // Process all prices and add isFavorite flag
      return {
        data:
          priceData.data?.map((price: PriceData) => {
            // Check if this price is favorited using token_id
            const isFav = favorites.some(
              (fav: { priceId: string }) =>
                fav.priceId?.toString() === price.token_id
            );

            return {
              ...price,
              event_id: String(price.event_id),
              isFavorite: isFav
            };
          }) || []
      };
    } catch (error) {
      console.error('Error fetching current prices:', error);
      return { data: [] };
    }
  };

  const fetchMarketStats = async ({
    tag,
    creator
  }: {
    tag?: string;
    creator?: string;
  }) => {
    const token = await getAccessToken();

    // Fetch market stats with retry
    const statsRes = await fetchWithRetry(
      '/api/markets-dashboard',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tag, creator })
      },
      'Failed to fetch market stats'
    );

    // Determine which type of favorites to fetch
    const favoritesEndpoint = tag
      ? `/api/favorites/tags?userId=${user?.id}`
      : `/api/favorites/creators?userId=${user?.id}`;

    // Fetch favorites
    const favoritesRes = user?.id
      ? await fetch(favoritesEndpoint, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        }).catch(() => null)
      : null;

    const statsData = await statsRes.json();
    const favorites =
      favoritesRes && favoritesRes.ok ? await favoritesRes.json() : [];

    return (
      statsData.data?.map((market: MarketStats) => ({
        ...market,
        isFavorite: favorites.some(
          (fav: { tagName?: string; creatorId?: string }) =>
            tag
              ? fav.tagName === tag
              : fav.creatorId?.toString() === String(market.creator_name)
        )
      })) || []
    );
  };

  const marketStatsQuery = ({
    tag,
    creator
  }: {
    tag?: string;
    creator?: string;
  }) =>
    useQuery({
      queryKey: ['marketStats', tag || creator],
      queryFn: () => fetchMarketStats({ tag, creator }),
      enabled: !!(tag || creator),
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const fetchCreatorMarketStats = async (creator: string) => {
    const token = await getAccessToken();

    // Fetch creator market stats with retry
    const creatorRes = await fetchWithRetry(
      '/api/markets-dashboard',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creator })
      },
      'Failed to fetch creator market stats'
    );

    // Fetch favorites (not using retry here as this is less likely to be rate-limited)
    const favoritesRes = user?.id
      ? await fetch(`/api/favorites/creators?userId=${user.id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        }).catch(() => null)
      : null;

    const creatorData = await creatorRes.json();
    const favorites =
      favoritesRes && favoritesRes.ok ? await favoritesRes.json() : [];

    return (
      creatorData.data?.map((market: MarketStats) => ({
        ...market,
        isFavorite: favorites.some(
          (fav: { creatorId: string }) =>
            fav.creatorId?.toString() === String(market.creator_name)
        )
      })) || []
    );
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

  const fetchOverallStats = async () => {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL}/api/overall-counts`,
      {
        next: { revalidate: 3600 }
      }
    );
    if (!response.ok) throw new Error('Failed to fetch overall stats');
    return response.json();
  };

  const fetchTagPositions = async (tag: string) => {
    const response = await fetch('/api/markets-positions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tag })
    });
    if (!response.ok) throw new Error('Failed to fetch tag positions');
    const data = await response.json();
    return data.data || [];
  };

  const fetchTraderPositions = async (traderId: string) => {
    const response = await fetchWithRetry(
      '/api/traders-positions',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trader_id: traderId })
      },
      'Failed to fetch trader positions'
    );
    return response.json();
  };

  const fetchTraderPnlHistory = async (
    traderId: string,
    eventTitle: string | null
  ) => {
    const response = await fetchWithRetry(
      '/api/traders-pnl-history',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trader_id: traderId,
          event_title: eventTitle
        })
      },
      'Failed to fetch trader PnL history'
    );
    return response.json();
  };

  const fetchTraderPositionsHistory = async (
    traderId: string,
    eventTitle: string | null
  ) => {
    const response = await fetchWithRetry(
      '/api/traders-positions-history',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trader_id: traderId,
          event_title: eventTitle
        })
      },
      'Failed to fetch trader positions history'
    );

    return response.json();
  };

  const fetchTraderTagPerformance = async (traderId: string) => {
    const response = await fetchWithRetry(
      '/api/traders-tag-performance',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trader_id: traderId
        })
      },
      'Failed to fetch trader tag performance'
    );
    return response.json();
  };

  // Add new function to fetch traders by tag
  const fetchTradersByTag = async (
    tag: string,
    sorting?: { id: string; desc: boolean }
  ) => {
    try {
      const token = await getAccessToken();

      // Fetch favorites if user is authenticated
      const favoritesRes = user?.id
        ? await fetch(`/api/favorites/traders?userId=${user.id}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            }
          }).catch(() => null)
        : null;

      // Get favorite trader IDs
      const favorites =
        favoritesRes && favoritesRes.ok ? await favoritesRes.json() : [];

      // Make the main API request
      const response = await fetchWithRetry(
        '/api/traders-tag-performance',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tag,
            sortColumn: sorting?.id,
            sortDirection: sorting?.desc ? 'DESC' : 'ASC'
          })
        },
        'Failed to fetch traders by tag'
      );

      const result = await response.json();

      // Add isFavorite flag to each trader
      if (result.data && Array.isArray(result.data)) {
        // Pre-process favorites into a Set for O(1) lookups
        const favoriteSet = new Set<string>();
        for (const fav of favorites) {
          if (fav.traderId) {
            favoriteSet.add(fav.traderId);
          }
        }

        // Add isFavorite property to each trader
        for (let i = 0; i < result.data.length; i++) {
          result.data[i].isFavorite = favoriteSet.has(result.data[i].trader);
        }
      }

      return result;
    } catch (error) {
      console.error('Error in fetchTradersByTag:', error);
      return { data: [], success: false };
    }
  };

  const marketPositionsQuery = (eventId: string, trader: string | null) =>
    useQuery({
      queryKey: ['marketPositions', eventId, trader],
      queryFn: () => fetchMarketPositions(eventId, trader),
      enabled: !!eventId,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const marketHoldersQuery = (eventId: string) =>
    useQuery({
      queryKey: ['marketHolders', eventId],
      queryFn: () => fetchMarketHolders(eventId),
      enabled: !!eventId,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const marketPricesQuery = (eventId: string, enabled: boolean = true) =>
    useQuery({
      queryKey: ['marketPrices', eventId],
      queryFn: () => fetchMarketPrices(eventId),
      enabled: !!eventId && enabled,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const currentPricesQuery = (eventId: string, enabled: boolean = true) =>
    useQuery({
      queryKey: ['currentPrices', eventId],
      queryFn: () => fetchCurrentPrices(eventId),
      enabled: !!eventId && enabled,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const creatorMarketStatsQuery = (creator: string) =>
    useQuery({
      queryKey: ['creatorMarketStats', creator],
      queryFn: () => fetchCreatorMarketStats(creator),
      enabled: !!creator,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const creatorPositionsQuery = (creator: string) =>
    useQuery({
      queryKey: ['creatorPositions', creator],
      queryFn: () => fetchCreatorPositions(creator),
      enabled: !!creator,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const overallStatsQuery = (enabled: boolean = false) =>
    useQuery({
      queryKey: ['overallStats'],
      queryFn: fetchOverallStats,
      staleTime: 1000 * 60 * 15, // 15 minutes (was 60)
      retry: 1,
      enabled: enabled, // Remove dependency on 'ready'
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const tagPositionsQuery = (tag: string, options?: { enabled?: boolean }) =>
    useQuery({
      queryKey: ['tagPositions', tag],
      queryFn: () => fetchTagPositions(tag),
      staleTime: 1000 * 60 * 15, // 15 minutes
      enabled: typeof options?.enabled === 'boolean' ? options.enabled : !!tag,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const fetchTraderData = async (
    search?: string,
    sorting?: { id: string; desc: boolean },
    pnlRange?: [number, number],
    activePositionsRange?: [number, number],
    totalWinsRange?: [number, number],
    totalLossesRange?: [number, number],
    winRateRange?: [number, number],
    currentValueRange?: [number, number],
    totalPositionsRange?: [number, number]
  ) => {
    try {
      const token = await getAccessToken();

      // Fetch favorites first
      const favoritesRes = user?.id
        ? await fetch(`/api/favorites/traders?userId=${user.id}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            }
          }).catch(() => null)
        : null;

      // Get favorite trader IDs
      const favorites = favoritesRes ? await favoritesRes.json() : [];
      const favoriteTraderIds = favorites
        .map((fav: { traderId: string }) => fav.traderId)
        .filter(Boolean);

      // Use the fetchWithRetry helper
      const tradersResponse = await fetchWithRetry(
        '/api/traders-dashboard',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            searchQuery: search || undefined,
            sortColumn: sorting?.id || undefined,
            sortDirection: sorting?.desc ? 'DESC' : 'ASC',
            // Only include favoriteTraderIds if we're not filtering by PnL range
            ...(pnlRange ? {} : { favoriteTraderIds }),
            minPnL: pnlRange?.[0],
            maxPnL: pnlRange?.[1],
            minActivePositions: activePositionsRange?.[0],
            maxActivePositions: activePositionsRange?.[1],
            minWinAmount: totalWinsRange?.[0],
            maxWinAmount: totalWinsRange?.[1],
            minLossAmount: totalLossesRange?.[0],
            maxLossAmount: totalLossesRange?.[1],
            minWinRate: winRateRange?.[0],
            maxWinRate: winRateRange?.[1],
            minCurrentValue: currentValueRange?.[0],
            maxCurrentValue: currentValueRange?.[1],
            minTotalPositions: totalPositionsRange?.[0],
            maxTotalPositions: totalPositionsRange?.[1]
          })
        },
        'Failed to fetch trader data',
        4,
        1500
      );

      const traderData = await tradersResponse.json();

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
        // Only mark as favorite if it's in the favorite set AND within the PnL range
        const isFavorite = favoriteSet.has(trader.trader);
        const isInPnLRange =
          !pnlRange ||
          (trader.overall_gain >= pnlRange[0] &&
            trader.overall_gain <= pnlRange[1]);

        result[i] = {
          ...trader,
          isFavorite: isFavorite && isInPnLRange
        };
      }

      return result;
    } catch (error) {
      console.error('Error in fetchTraderData:', error);
      return [];
    }
  };

  const traderPnlQuery = (
    search?: string,
    sorting?: { id: string; desc: boolean },
    pnlRange?: [number, number],
    activePositionsRange?: [number, number],
    totalWinsRange?: [number, number],
    totalLossesRange?: [number, number],
    winRateRange?: [number, number],
    currentValueRange?: [number, number],
    totalPositionsRange?: [number, number]
  ) =>
    useQuery({
      queryKey: [
        'traderPnl',
        search,
        sorting,
        pnlRange,
        activePositionsRange,
        totalWinsRange,
        totalLossesRange,
        winRateRange,
        currentValueRange,
        totalPositionsRange
      ],
      queryFn: () =>
        fetchTraderData(
          search,
          sorting,
          pnlRange,
          activePositionsRange,
          totalWinsRange,
          totalLossesRange,
          winRateRange,
          currentValueRange,
          totalPositionsRange
        ),
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      enabled: ready,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const traderPositionsQuery = (traderId: string) =>
    useQuery({
      queryKey: ['traderPositions', traderId],
      queryFn: () => fetchTraderPositions(traderId),
      enabled: !!traderId,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const traderPnlHistoryQuery = (traderId: string, eventTitle: string | null) =>
    useQuery({
      queryKey: ['traderPnlHistory', traderId, eventTitle],
      queryFn: () => fetchTraderPnlHistory(traderId, eventTitle),
      enabled: !!traderId,
      staleTime: 1000 * 60 * 15, // 15 minutes
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const traderPositionsHistoryQuery = (
    traderId: string,
    eventTitle: string | null
  ) =>
    useQuery({
      queryKey: ['traderPositionsHistory', traderId, eventTitle],
      queryFn: () => fetchTraderPositionsHistory(traderId, eventTitle),
      enabled: !!traderId,
      staleTime: 1000 * 60 * 15, // 15 minutes
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const traderTagPerformanceQuery = (traderId: string) =>
    useQuery({
      queryKey: ['traderTagPerformance', traderId],
      queryFn: () => fetchTraderTagPerformance(traderId),
      enabled: !!traderId,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  // Add new query hook for traders by tag
  const tradersByTagQuery = (
    tag: string,
    sorting?: { id: string; desc: boolean },
    enabled: boolean = true
  ) =>
    useQuery({
      queryKey: ['tradersByTag', tag, sorting],
      queryFn: () => fetchTradersByTag(tag, sorting),
      enabled: !!tag && enabled,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const fetchSingleMarketDetails = async (eventId: string) => {
    const response = await fetch('/api/markets-dashboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId }) // Pass eventId directly
    });
    if (!response.ok) throw new Error('Failed to fetch single market details');
    return response.json();
  };

  const singleMarketDetailsQuery = (eventId: string) =>
    useQuery({
      queryKey: ['singleMarketDetails', eventId],
      queryFn: () => fetchSingleMarketDetails(eventId),
      enabled: !!eventId,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const fetchCreatorData = async (
    search?: string,
    sorting?: { id: string; desc: boolean }
  ) => {
    try {
      const token = await getAccessToken();

      // Get all markets to calculate creator stats
      const [marketsRes, favoritesRes] = await Promise.all([
        fetch('/api/markets-dashboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        }),
        user?.id
          ? fetch(`/api/favorites/creators?userId=${user.id}`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              }
            })
          : Promise.resolve(null)
      ]);

      if (!marketsRes.ok) {
        throw new Error(
          `Failed to fetch market data: ${marketsRes.statusText}`
        );
      }

      const marketData = await marketsRes.json();
      const favorites =
        favoritesRes && favoritesRes.ok ? await favoritesRes.json() : [];

      const favoriteSet = new Set(
        favorites.map((fav: { creatorId: string }) => fav.creatorId)
      );

      // Group markets by creator and calculate stats
      const statsByCreator =
        marketData.data?.reduce(
          (acc: Record<string, any>, market: MarketStats) => {
            const creator = market.creator_name;
            if (!creator || creator === 'None') return acc;

            if (!acc[creator]) {
              acc[creator] = {
                creator_name: creator,
                market_count: 0,
                total_volume: 0,
                isFavorite: favoriteSet.has(creator)
              };
            }

            acc[creator].market_count++;
            acc[creator].total_volume = Math.round(
              acc[creator].total_volume + market.volume
            );

            return acc;
          },
          {}
        ) || {};

      // Convert to array and apply sorting if provided
      let creatorList = Object.values(statsByCreator);

      if (search) {
        const searchLower = search.toLowerCase();
        creatorList = creatorList.filter((creator: any) =>
          creator.creator_name.toLowerCase().includes(searchLower)
        );
      }

      if (sorting) {
        creatorList.sort((a: any, b: any) => {
          const factor = sorting.desc ? -1 : 1;
          return (a[sorting.id] > b[sorting.id] ? 1 : -1) * factor;
        });
      } else {
        // Default sort by volume
        creatorList.sort((a: any, b: any) => b.total_volume - a.total_volume);
      }

      return creatorList;
    } catch (error) {
      console.error('Error in fetchCreatorData:', error);
      return [];
    }
  };

  const creatorDataQuery = (
    search?: string,
    sorting?: { id: string; desc: boolean },
    enabled: boolean = false
  ) =>
    useQuery({
      queryKey: ['creatorData', user?.id, search, sorting],
      queryFn: () => fetchCreatorData(search, sorting),
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      enabled: enabled && ready, // Use the passed enabled flag combined with ready
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const fetchTagData = async () => {
    try {
      const token = await getAccessToken();
      const [marketsRes, favoritesRes] = await Promise.all([
        fetch('/api/markets-dashboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        }),
        user?.id
          ? fetch(`/api/favorites/tags?userId=${user.id}`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              }
            })
          : Promise.resolve(null)
      ]);

      if (!marketsRes.ok) {
        throw new Error(
          `Failed to fetch market data: ${marketsRes.statusText}`
        );
      }

      const marketData = await marketsRes.json();
      const favorites =
        favoritesRes && favoritesRes.ok ? await favoritesRes.json() : [];

      // Convert favorites to a Set for O(1) lookups
      const favoriteSet = new Set(
        favorites.map((fav: { tagName: string }) => fav.tagName)
      );

      // Group markets by tag and calculate stats
      const statsByTag =
        marketData.data?.reduce(
          (acc: Record<string, any>, market: MarketStats) => {
            market.tags?.forEach((tag) => {
              if (!tag || tag === 'All') return;

              if (!acc[tag]) {
                acc[tag] = {
                  tag,
                  market_count: 0,
                  total_volume: 0,
                  isFavorite: favoriteSet.has(tag)
                };
              }

              acc[tag].market_count++;
              acc[tag].total_volume = Math.round(
                acc[tag].total_volume + market.volume
              );
            });
            return acc;
          },
          {}
        ) || {};

      return Object.values(statsByTag);
    } catch (error) {
      console.error('Error in fetchTagData:', error);
      return [];
    }
  };

  const tagDataQuery = (enabled: boolean = false) =>
    useQuery({
      queryKey: ['tagData', user?.id],
      queryFn: fetchTagData,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      enabled: enabled && ready, // Use the passed enabled flag combined with ready
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  // Add new fetchMarketsTerminal function
  const fetchMarketsTerminal = async (eventId?: string) => {
    try {
      const token = await getAccessToken();
      const [terminalRes, favoritesRes] = await Promise.all([
        fetch('/api/markets-terminal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event_id: eventId })
        }),
        user?.id
          ? fetch(`/api/favorites/prices?userId=${user.id}`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              }
            }).catch((err) => {
              console.error('Failed to fetch favorite prices:', err);
              return null;
            })
          : null
      ]);

      if (!terminalRes.ok) throw new Error('Failed to fetch terminal data');

      const terminalData = await terminalRes.json();
      let favorites: any[] = [];

      if (favoritesRes && favoritesRes.ok) {
        favorites = await favoritesRes.json().catch((err) => {
          console.error('Failed to parse favorites response:', err);
          return [];
        });
      }

      // Process all prices and add isFavorite flag
      return {
        data:
          terminalData.data?.map((item: any) => {
            // Check if this price is favorited using token_id
            const isFav = favorites.some(
              (fav: { priceId: string }) =>
                fav.priceId?.toString() === item.token_id
            );

            return {
              ...item,
              event_id: String(item.event_id),
              isFavorite: isFav
            };
          }) || []
      };
    } catch (error) {
      console.error('Error fetching terminal data:', error);
      return { data: [] };
    }
  };

  // Add new marketsTerminalQuery
  const marketsTerminalQuery = (eventId?: string, enabled: boolean = false) =>
    useQuery({
      queryKey: ['marketsTerminal', eventId, user?.id],
      queryFn: () => fetchMarketsTerminal(eventId),
      enabled: enabled && ready, // Only enable if passed as true AND privy is ready
      staleTime: 1000 * 60 * 15, // 15 minutes
      refetchOnWindowFocus: false, // Disable auto-refetching on window focus
      refetchOnMount: false, // Disable refetching on component mount
      refetchOnReconnect: false, // Disable refetching on reconnect
      retry: 1
    });

  // Add new fetchCombinedMarkets function
  const fetchCombinedMarkets = async (
    searchQuery?: string,
    selectedStatuses?: string[],
    selectedSources?: string[]
  ) => {
    try {
      const response = await fetch('/api/combined-markets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          searchQuery,
          selectedStatuses,
          selectedSources
        })
      });

      if (!response.ok)
        throw new Error('Failed to fetch combined markets data');
      const result = await response.json();
      return result.data || [];
    } catch (error) {
      console.error('Error fetching combined markets data:', error);
      return [];
    }
  };

  // Add new combinedMarketsQuery
  const combinedMarketsQuery = (
    searchQuery?: string,
    selectedStatuses?: string[],
    selectedSources?: string[]
  ) =>
    useQuery({
      queryKey: [
        'combinedMarkets',
        searchQuery,
        selectedStatuses,
        selectedSources
      ],
      queryFn: () =>
        fetchCombinedMarkets(searchQuery, selectedStatuses, selectedSources),
      staleTime: 1000 * 60 * 15, // 15 minutes
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: 1
    });

  // Add new fetch and query for Market Summary
  const fetchMarketSummary = async (eventId: string) => {
    const response = await fetchWithRetry(
      '/api/market-summary',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId })
      },
      'Failed to fetch market summary'
    );
    const data = await response.json();
    return data; // Assuming API returns { data: MarketSummaryData[] }
  };

  const marketSummaryQuery = (eventId: string) =>
    useQuery({
      queryKey: ['marketSummary', eventId],
      queryFn: () => fetchMarketSummary(eventId),
      enabled: !!eventId,
      staleTime: 1000 * 60 * 15, // 15 minutes
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: 1
    });

  // Add new fetch function for market open interest
  const fetchMarketOpenInterest = async (eventId: string) => {
    const response = await fetch('/api/event-open-interest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_id: eventId })
    });
    if (!response.ok) throw new Error('Failed to fetch market open interest');
    const data = await response.json();
    return data;
  };

  // Add new query hook for market open interest
  const marketOpenInterestQuery = (eventId: string, enabled: boolean = true) =>
    useQuery({
      queryKey: ['marketOpenInterest', eventId],
      queryFn: () => fetchMarketOpenInterest(eventId),
      enabled: !!eventId && enabled,
      staleTime: 1000 * 60 * 15, // 15 minutes
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: 1
    });

  // Add new function to fetch available trader tags
  const fetchAvailableTraderTags = async () => {
    const response = await fetchWithRetry(
      '/api/traders-available-tags',
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      },
      'Failed to fetch available trader tags'
    );
    return response.json();
  };

  // Add new query hook for available trader tags
  const availableTraderTagsQuery = (enabled: boolean = true) =>
    useQuery({
      queryKey: ['availableTraderTags'],
      queryFn: fetchAvailableTraderTags,
      enabled: enabled,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  // Trader view related functions
  const { mutateAsync: saveTraderView } = useMutation({
    mutationFn: async ({
      name,
      filters
    }: {
      name: string;
      filters: SavedTraderView['filters'];
    }) => {
      const token = await getAccessToken();
      const response = await fetch('/api/favorites/trader-views', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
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
      queryClient.invalidateQueries({
        queryKey: ['savedTraderViews', user?.id]
      });
      toast({
        title: 'View saved',
        description: 'Your trader view has been saved',
        variant: 'default',
        duration: 3000
      });
    },
    onError: (error: Error) => {
      toast({
        title: error.message.includes('already exists')
          ? 'Duplicate View Name'
          : 'Error',
        description: error.message.includes('already exists')
          ? 'A view with this name already exists. Please choose a different name.'
          : 'Failed to save trader view',
        variant: 'destructive',
        duration: 3000
      });
    }
  });

  const { mutateAsync: deleteTraderView } = useMutation({
    mutationFn: async (viewId: number) => {
      const token = await getAccessToken();
      const response = await fetch('/api/favorites/trader-views', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ viewId })
      });
      if (!response.ok) throw new Error('Failed to delete trader view');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedTraderViews'] });
      toast({
        title: 'View deleted successfully',
        description: 'Your trader view has been deleted.',
        duration: 3000
      });
    },
    onError: () => {
      toast({
        title: 'Failed to delete view',
        description: 'There was an error deleting your trader view.',
        variant: 'destructive',
        duration: 3000
      });
    }
  });

  const fetchSavedTraderViews = async () => {
    if (!user?.id || !ready) return [];
    const token = await getAccessToken();
    const response = await fetch(
      `/api/favorites/trader-views?userId=${user.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    if (!response.ok) throw new Error('Failed to fetch saved trader views');
    const data = await response.json();
    return data as SavedTraderView[];
  };

  const savedTraderViewsQuery = (enabled: boolean = false) =>
    useQuery({
      queryKey: ['savedTraderViews', user?.id],
      queryFn: fetchSavedTraderViews,
      enabled: !!user?.id && ready && enabled,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: 1,
      staleTime: 1000 * 60 * 15
    });

  return {
    marketQuery,
    priceQuery,
    traderPnlQuery,
    creatorDataQuery,
    tagDataQuery,
    updateFavorite,
    isUpdatingFavorite,
    saveMarketView,
    deleteMarketView,
    saveCombinedMarketView,
    deleteCombinedMarketView,
    savedCombinedViewsQuery,
    saveTraderView,
    deleteTraderView,
    savedTraderViewsQuery,
    savedViewsQuery,
    overallStatsQuery,
    singleMarketDetailsQuery,
    marketPositionsQuery,
    marketHoldersQuery,
    marketPricesQuery,
    currentPricesQuery,
    marketStatsQuery,
    creatorPositionsQuery,
    tagPositionsQuery,
    traderPositionsQuery,
    traderPnlHistoryQuery,
    traderPositionsHistoryQuery,
    traderTagPerformanceQuery,
    tradersByTagQuery,
    availableTraderTagsQuery,
    marketsTerminalQuery,
    marketSummaryQuery,
    marketOpenInterestQuery,
    combinedMarketsQuery
  };
}
