'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useWallet } from '@/lib/useWallet';
import { MarketStats, PriceData, FavoriteParams } from '@/utils/types';
import { toast } from '@/components/ui/Toasts/use-toast';
import { SortingState } from '@tanstack/react-table';
import React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';

// Interface for Home Events API
interface HomeEvent {
  event_id: string;
  title: string;
  enddate?: string; // For ending soon
  startdate?: string; // For new markets
  icon: string | null;
  volume: number;
  tags?: string | null; // Added tags property
}

// Interface for Trader Performance Highlights API
interface PerformanceHighlight {
  period: string; // Added
  type: string; // Type will be 'Wins' or 'Losses'
  trader_id: string;
  trader_name: string | null;
  event_id: string;
  event_title: string;
  icon: string | null;
  overall_gain: number;
  closeddate: string | null; // Added closeddate
  // rank: number; // Removed
}

// Type for favorite market IDs response
interface FavoriteMarket {
  marketId: string;
  // Potentially other fields if the API returns more
}

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content ref={ref} className={className} {...props} />
));

// Define valid tabs for type safety and validation
const VALID_MARKET_TABS = [
  'overview',
  'prices',
  'positions',
  'openInterest',
  'trades'
];

export function usePolymarketData() {
  const { user, getAccessToken, ready } = useWallet();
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
          throw new Error('Price favoriting has been removed.');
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
        if (!response.ok) {
          if (response.status === 403) {
            const data = await response.json().catch(() => ({}));
            if (data.error === 'FAVORITE_LIMIT_REACHED') {
              const err = new Error('FAVORITE_LIMIT_REACHED');
              (err as any).upgradeUrl = data.upgradeUrl;
              (err as any).currentCount = data.currentCount;
              (err as any).maxCount = data.maxCount;
              throw err;
            }
          }
          throw new Error('Failed to update favorite');
        }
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
        if (variables.tagName) queriesToCancel.push(['tagData', user?.id]);
        if (variables.creatorId) queriesToCancel.push(['creatorDashboardData']);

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

          // For availableTags data
          previousData['availableTags'] = queryClient.getQueryData([
            'availableTags',
            user?.id
          ]);

          queryClient.setQueryData(['availableTags', user?.id], (old: any[]) =>
            old?.map((tag) =>
              tag.tag === variables.tagName
                ? { ...tag, isFavorite: variables.isFavorite }
                : tag
            )
          );
        }

        // For creator data
        if (variables.creatorId) {
          // Store previous data using the correct key structure
          const queryCache = queryClient.getQueryCache();
          const creatorQueries = queryCache.findAll({
            // Find queries starting with 'creatorDashboardData'
            queryKey: ['creatorDashboardData']
          });

          // Store creator queries data for rollback
          creatorQueries.forEach((query) => {
            const key = JSON.stringify(query.queryKey);
            previousData[key] = queryClient.getQueryData(query.queryKey);
          });

          // Optimistically update all matching queries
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
              // queryClient.setQueryData(['priceData', user?.id], value); // Removed priceData case
            } else if (key === 'tagData') {
              queryClient.setQueryData(['tagData', user?.id], value);
            } else if (key === 'creatorData') {
              // This else if might not be strictly needed anymore if only 'creatorDashboardData' is used,
              // but keeping it doesn't hurt for rollback if 'creatorData' was somehow stored.
              queryClient.setQueryData(['creatorData', user?.id], value);
            } else if (key === 'availableTags') {
              queryClient.setQueryData(['availableTags', user?.id], value);
            }
          }
        });

        console.error('Error updating favorite:', error);
        if (error instanceof Error && error.message === 'FAVORITE_LIMIT_REACHED') {
          toast({
            title: 'Favorite limit reached',
            description: 'Free tier is limited to 7 favorites per type. Upgrade to Premium or Elite for unlimited favorites.',
            variant: 'destructive',
            duration: 5000
          });
        } else {
          toast({
            title: 'Error',
            description: 'Failed to update favorite',
            variant: 'destructive',
            duration: 3000
          });
        }
      },
      onSuccess: (_, variables) => {
        // Invalidate the favorites query
        queryClient.invalidateQueries({ queryKey: ['favorites'] });

        // Invalidate the specific data query based on the type of favorite
        if (variables.marketId) {
          queryClient.invalidateQueries({ queryKey: ['marketData', user?.id] });
          queryClient.invalidateQueries({
            queryKey: ['userFavoriteMarketIds', user?.id]
          });
        } else if (variables.priceId) {
          // queryClient.invalidateQueries({ queryKey: ['priceData', user?.id] }); // Removed priceId case
          //
          // // Find and invalidate any currentPrices queries
          // const queryCache = queryClient.getQueryCache();
          // const currentPricesQueries = queryCache.findAll({
          //   queryKey: ['currentPrices']
          // });
          //
          // currentPricesQueries.forEach((query) => {
          //   queryClient.invalidateQueries({ queryKey: query.queryKey });
          // });
        } else if (variables.traderId) {
          // Invalidate traderPnl query
          queryClient.invalidateQueries({ queryKey: ['traderPnl'] });

          // Also invalidate tradersByTag queries for category view
          queryClient.invalidateQueries({ queryKey: ['tradersByTag'] });
        } else if (variables.tagName) {
          queryClient.invalidateQueries({ queryKey: ['tagData', user?.id] });
          // Also invalidate availableTags query
          queryClient.invalidateQueries({
            queryKey: ['availableTags', user?.id]
          });
        } else if (variables.creatorId) {
          // Invalidate queries starting with 'creatorDashboardData'
          queryClient.invalidateQueries({
            queryKey: ['creatorDashboardData']
          });
        }

        const type = variables.marketId
          ? 'Market'
          : variables.priceId
            ? 'Price' // This will now likely not be hit, or error out earlier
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

  const fetchMarketData = async (
    searchQuery?: string,
    favoriteMarketIds?: string[]
  ) => {
    try {
      const apiRequestBody: any = { searchQuery };
      if (favoriteMarketIds && favoriteMarketIds.length > 0) {
        apiRequestBody.eventIds = favoriteMarketIds;
      }

      const marketsRes = await fetch('/api/markets-dashboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiRequestBody)
      });

      if (!marketsRes.ok) {
        throw new Error(
          `Failed to fetch market data: ${marketsRes.statusText}`
        );
      }

      const marketData = await marketsRes.json();
      let favoritesToCompare: { marketId: string }[] = [];

      if (
        !(favoriteMarketIds && favoriteMarketIds.length > 0) &&
        user?.id &&
        ready
      ) {
        try {
          const token = await getAccessToken();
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
            favoritesToCompare = await favoritesRes.json().catch(() => []);
          } else if (favoritesRes) {
            console.error(
              'Failed to fetch favorites:',
              favoritesRes.status,
              favoritesRes.statusText
            );
          }
        } catch (err) {
          console.error('Error fetching or parsing favorites:', err);
        }
      }

      if (!Array.isArray(marketData.data)) {
        console.error('Invalid market data format:', marketData);
        return [];
      }

      return (
        marketData.data?.map((market: MarketStats) => ({
          ...market,
          isFavorite:
            favoriteMarketIds && favoriteMarketIds.length > 0
              ? true
              : favoritesToCompare.some(
                  (fav) => fav.marketId?.toString() === String(market.event_id)
                )
        })) || []
      );
    } catch (error) {
      console.error('Error fetching market data:', error);
      return [];
    }
  };

  const marketQuery = (
    enabled: boolean = false,
    searchQuery?: string,
    favoriteMarketIds?: string[]
  ) =>
    useQuery({
      queryKey: ['marketData', user?.id, searchQuery, favoriteMarketIds],
      queryFn: () => fetchMarketData(searchQuery, favoriteMarketIds),
      staleTime: 1000 * 60 * 15,
      retry: 1,
      enabled: enabled,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const fetchUserFavoriteMarketIds = async (): Promise<string[]> => {
    if (!user?.id || !ready) {
      return [];
    }
    try {
      const token = await getAccessToken();
      const response = await fetch(`/api/favorites/markets?userId=${user.id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      if (!response.ok) {
        console.error(
          'Failed to fetch user favorite market IDs:',
          response.status,
          response.statusText
        );
        return [];
      }
      const favorites: FavoriteMarket[] = await response.json();
      return favorites.map((fav) => fav.marketId);
    } catch (error) {
      console.error('Error fetching user favorite market IDs:', error);
      return [];
    }
  };

  const userFavoriteMarketIdsQuery = (enabled: boolean = true) =>
    useQuery({
      queryKey: ['userFavoriteMarketIds', user?.id],
      queryFn: fetchUserFavoriteMarketIds,
      staleTime: 1000 * 60 * 5, // 5 minutes, can be adjusted
      enabled: enabled && !!user?.id && ready,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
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
      const pricesRes = await fetch('/api/prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_id: eventId })
      });

      if (!pricesRes.ok) throw new Error('Failed to fetch current prices');

      const priceData = await pricesRes.json();

      // Process all prices and add isFavorite flag
      return {
        data:
          priceData.data?.map((price: PriceData) => {
            return {
              ...price,
              event_id: String(price.event_id)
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
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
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
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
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

  const marketPositionsQuery = (
    eventId: string,
    trader: string | null,
    enabled: boolean = true
  ) =>
    useQuery({
      queryKey: ['marketPositions', eventId, trader],
      queryFn: () => fetchMarketPositions(eventId, trader),
      enabled: !!eventId && enabled,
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
      staleTime: 1000 * 60 * 15, // 15 minutes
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
    totalPositionsRange?: [number, number],
    tag?: string,
    selectedTraderTags?: string[],
    includeFavoritesOnly?: boolean,
    page: number = 1,
    pageSize: number = 100
  ) => {
    try {
      const token = await getAccessToken();

      const favoritesRes = user?.id
        ? await fetch(`/api/favorites/traders?userId=${user.id}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            }
          }).catch(() => null)
        : null;

      const favorites = favoritesRes ? await favoritesRes.json() : [];
      const favoriteTraderIds = favorites
        .map((fav: { traderId: string }) => fav.traderId)
        .filter(Boolean);

      // Always use traders-tag-performance endpoint
      const endpoint = '/api/traders-tag-performance';

      const effectiveTag = tag === undefined || tag === '' ? 'Overall' : tag;

      const body: any = {
        tag: effectiveTag, // Use effectiveTag which defaults to "Overall"
        searchQuery: search || undefined,
        sortColumn: sorting?.id || undefined,
        sortDirection: sorting?.desc ? 'DESC' : 'ASC',
        limit: pageSize,
        offset: (page - 1) * pageSize,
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
        maxTotalPositions: totalPositionsRange?.[1],
        selectedTraderTags:
          selectedTraderTags && selectedTraderTags.length > 0
            ? selectedTraderTags
            : undefined,
        favoriteTraderIds:
          favoriteTraderIds.length > 0 ? favoriteTraderIds : undefined, // Pass if available
        includeFavoritesOnly: includeFavoritesOnly || undefined
      };

      const params = new URLSearchParams({
        tag: effectiveTag,
        sortDirection: sorting?.desc ? 'DESC' : 'ASC',
        limit: String(pageSize),
        offset: String((page - 1) * pageSize),
      });
      if (sorting?.id) params.set('sortColumn', sorting.id);
      if (search) params.set('searchQuery', search);
      if (body.minPnL !== undefined) params.set('minPnL', String(body.minPnL));
      if (body.maxPnL !== undefined) params.set('maxPnL', String(body.maxPnL));
      if (body.minActivePositions !== undefined) params.set('minActivePositions', String(body.minActivePositions));
      if (body.maxActivePositions !== undefined) params.set('maxActivePositions', String(body.maxActivePositions));
      if (body.minWinAmount !== undefined) params.set('minWinAmount', String(body.minWinAmount));
      if (body.maxWinAmount !== undefined) params.set('maxWinAmount', String(body.maxWinAmount));
      if (body.minLossAmount !== undefined) params.set('minLossAmount', String(body.minLossAmount));
      if (body.maxLossAmount !== undefined) params.set('maxLossAmount', String(body.maxLossAmount));
      if (body.minWinRate !== undefined) params.set('minWinRate', String(body.minWinRate));
      if (body.maxWinRate !== undefined) params.set('maxWinRate', String(body.maxWinRate));
      if (body.minCurrentValue !== undefined) params.set('minCurrentValue', String(body.minCurrentValue));
      if (body.maxCurrentValue !== undefined) params.set('maxCurrentValue', String(body.maxCurrentValue));
      if (body.minTotalPositions !== undefined) params.set('minTotalPositions', String(body.minTotalPositions));
      if (body.maxTotalPositions !== undefined) params.set('maxTotalPositions', String(body.maxTotalPositions));
      if (body.includeFavoritesOnly) params.set('includeFavoritesOnly', 'true');
      if (favoriteTraderIds.length > 0) favoriteTraderIds.forEach((id: string) => params.append('favoriteTraderIds', id));
      if (body.selectedTraderTags?.length) body.selectedTraderTags.forEach((t: string) => params.append('selectedTraderTags', t));

      const tradersResponse = await fetchWithRetry(
        `/api/traders-tag-performance?${params.toString()}`,
        { method: 'GET' },
        `Failed to fetch trader data from ${endpoint}`,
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
        const isFavorite = favoriteSet.has(trader.trader);

        // Adjust isInPnLRange logic if pnlRange is not always set
        const isInPnLRange =
          !pnlRange ||
          (trader.overall_gain >= (pnlRange[0] ?? -Infinity) &&
            trader.overall_gain <= (pnlRange[1] ?? Infinity));

        result[i] = {
          ...trader,
          // isFavorite: isFavorite && isInPnLRange // Original logic
          // For tag-specific views, isFavorite might just depend on the favoriteSet
          // For overall view, isInPnLRange might be more relevant for the isFavorite flag display
          isFavorite:
            isFavorite && (tag && tag !== 'Overall' ? true : isInPnLRange)
        };
      }

      return {
        data: result,
        total: traderData.totalCount || result.length,
        page,
        pageSize,
        totalPages: traderData.totalPages || 1,
      };
    } catch (error) {
      console.error('Error in fetchTraderData:', error);
      return { data: [], total: 0, page: 1, pageSize: 100, totalPages: 1 };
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
    totalPositionsRange?: [number, number],
    tag?: string,
    selectedTraderTags?: string[],
    includeFavoritesOnly?: boolean,
    page: number = 1,
    pageSize: number = 100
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
        totalPositionsRange,
        tag,
        selectedTraderTags,
        includeFavoritesOnly,
        page,
        pageSize,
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
          totalPositionsRange,
          tag,
          selectedTraderTags,
          includeFavoritesOnly,
          page,
          pageSize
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

  // --- Simplified fetch function for all creator data (no server-side filtering) ---
  const fetchCreatorDashboardData = async () => {
    try {
      const token = await getAccessToken(); // Needed for fetching favorites

      // Fetch favorites first
      const favoritesResPromise = user?.id
        ? fetch(`/api/favorites/creators?userId=${user.id}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            }
          }).catch(() => null)
        : Promise.resolve(null);

      // Fetch all creator data from the new endpoint (no search/sort params)
      const creatorsResPromise = fetchWithRetry(
        '/api/creators-dashboard',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}) // No search or sort - get all data
        },
        'Failed to fetch creator dashboard data'
      );

      const [creatorsRes, favoritesRes] = await Promise.all([
        creatorsResPromise,
        favoritesResPromise
      ]);

      if (!creatorsRes.ok) {
        const errorData = await creatorsRes.json().catch(() => ({}));
        throw new Error(
          errorData.error || 'Failed to fetch creator dashboard data'
        );
      }

      const creatorData = await creatorsRes.json();
      const favorites = favoritesRes
        ? await favoritesRes.json().catch(() => [])
        : [];

      const favoriteSet = new Set(
        favorites.map((fav: { creatorId: string }) => fav.creatorId)
      );

      // Add isFavorite flag client-side after fetching aggregated data
      const processedData =
        creatorData.data?.map((creator: any) => ({
          ...creator,
          isFavorite: favoriteSet.has(creator.creator_name)
        })) || [];

      return processedData;
    } catch (error) {
      console.error('Error fetching creator dashboard data:', error);
      return []; // Return empty array on error
    }
  };

  // --- Simplified creatorDataQuery to fetch all data once ---
  const creatorDataQuery = (enabled: boolean = false) =>
    useQuery({
      // Simplified queryKey - no search/sort since it's handled client-side
      queryKey: ['creatorDashboardData', user?.id],
      // Use the simplified fetch function
      queryFn: fetchCreatorDashboardData,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      enabled: enabled && ready, // Use the passed enabled flag combined with ready
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  // Add new fetch function for Market Summary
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
    if (!response.ok) throw new Error('Failed to fetch market summary');
    const data = await response.json();
    return data; // Return the complete response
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
      '/api/market-tags',
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      },
      'Failed to fetch available trader tags'
    );
    return response.json();
  };

  // Add new query hook for available trader tags
  const marketTagsQuery = (enabled: boolean = true) =>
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

  // Fetch available tags (just names)
  const fetchAvailableTags = async () => {
    try {
      const token = await getAccessToken();

      // Fetch available tags and favorites in parallel
      const [tagsRes, favoritesRes] = await Promise.all([
        fetch('/api/market-tags', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        }),
        user?.id
          ? fetch(`/api/favorites/tags?userId=${user.id}`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              }
            }).catch(() => null)
          : Promise.resolve(null)
      ]);

      if (!tagsRes.ok) {
        throw new Error(
          `Failed to fetch available tags: ${tagsRes.statusText}`
        );
      }

      const tagsData = await tagsRes.json();
      const favorites =
        favoritesRes && favoritesRes.ok ? await favoritesRes.json() : [];

      // Convert favorites to a Set for O(1) lookups
      const favoriteSet = new Set(
        favorites.map((fav: { tagName: string }) => fav.tagName)
      );

      // Add isFavorite flag to each tag
      return (tagsData.data || []).map((tag: any) => ({
        ...tag,
        isFavorite: favoriteSet.has(tag.tag)
      }));
    } catch (error) {
      console.error('Error fetching available tags:', error);
      return [];
    }
  };

  const availableTagsQuery = (enabled: boolean = true) =>
    useQuery({
      queryKey: ['availableTags', user?.id],
      queryFn: fetchAvailableTags,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      enabled: enabled && ready,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  const fetchGroupedMarketData = async (searchQuery?: string) => {
    try {
      let url = '/api/markets-grouped';
      if (searchQuery) {
        url += `?q=${encodeURIComponent(searchQuery)}`;
      }
      // Changed to GET and updated URL construction
      const response = await fetchWithRetry(
        url,
        { method: 'GET' }, // Changed to GET
        'Failed to fetch grouped market data'
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch grouped market data: ${response.statusText}`
        );
      }
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching grouped market data:', error);
      return [];
    }
  };

  const groupedMarketQuery = (enabled: boolean = false, searchQuery?: string) =>
    useQuery({
      queryKey: ['groupedMarketData', searchQuery], // Added searchQuery to queryKey
      queryFn: () => fetchGroupedMarketData(searchQuery), // Pass searchQuery
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      enabled: enabled,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  // --- NEW fetch function for Home Events ---
  const fetchHomeEvents = async (
    type: 'endingSoon' | 'newMarkets',
    limit?: number  // Add this
  ): Promise<HomeEvent[]> => {
    try {
      const params = new URLSearchParams({ type });
      if (limit) params.set('limit', String(limit));
      const response = await fetch(`/api/home-events?${params.toString()}`);
      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: `Failed to fetch ${type} events` }));
        throw new Error(errorData.error || `Failed to fetch ${type} events`);
      }
      const data: HomeEvent[] = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching ${type} events:`, error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(
        `An unknown error occurred while fetching ${type} events`
      );
    }
  };

  // --- NEW query hook for Home Events ---
  const homeEventsQuery = (
    type: 'endingSoon' | 'newMarkets',
    enabled: boolean = true,
    limit?: number  // Add this
  ) =>
    useQuery<HomeEvent[], Error>({
      queryKey: ['homeEvents', type, limit],  // Add limit to key
      queryFn: () => fetchHomeEvents(type, limit),
      staleTime: 1000 * 60 * 15, // 15 minutes (matches API revalidate)
      retry: 1,
      enabled: enabled,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: false
    });

  // --- NEW fetch function for Trader Performance Highlights ---
  const fetchTraderPerformanceHighlights = async (
    type: 'Wins' | 'Losses',
    period: string // Added period
  ): Promise<PerformanceHighlight[]> => {
    try {
      const response = await fetch(
        `/api/trader-performance-highlights?type=${encodeURIComponent(type)}&period=${encodeURIComponent(period)}` // Added period to API call
      );
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({
          error: `Failed to fetch trader performance ${type} for ${period}`
        }));
        throw new Error(
          errorData.error ||
            `Failed to fetch trader performance ${type} for ${period}`
        );
      }
      const data: PerformanceHighlight[] = await response.json();
      return data;
    } catch (error) {
      console.error(
        `Error fetching trader performance ${type} for ${period}:`,
        error
      );
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(
        `An unknown error occurred while fetching trader performance ${type} for ${period}`
      );
    }
  };

  // --- NEW query hook for Trader Performance Highlights ---
  const traderPerformanceHighlightsQuery = (
    type: 'Wins' | 'Losses',
    period: string, // Added period
    enabled: boolean = true
  ) =>
    useQuery<PerformanceHighlight[], Error>({
      queryKey: ['traderPerformanceHighlights', type, period], // Added period to queryKey
      queryFn: () => fetchTraderPerformanceHighlights(type, period),
      staleTime: 1000 * 60 * 15, // 15 minutes (matches API revalidate)
      retry: 1,
      enabled: enabled,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: false
    });

  // Add new function to fetch unique trader tags
  const fetchUniqueTraderTags = async () => {
    const response = await fetchWithRetry(
      '/api/trader-tags',
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      },
      'Failed to fetch unique trader tags'
    );
    return response.json();
  };

  // Add new query hook for unique trader tags
  const traderTagsQuery = (enabled: boolean = true) =>
    useQuery({
      queryKey: ['uniqueTraderTags'],
      queryFn: fetchUniqueTraderTags,
      enabled: enabled,
      staleTime: 1000 * 60 * 60, // 1 hour
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  // Add new function to fetch home prices
  const fetchHomePrices = async () => {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL}/api/home-prices`,
      {
        next: { revalidate: 3600 }
      }
    );
    if (!response.ok) throw new Error('Failed to fetch home prices');
    return response.json();
  };

  // Add new query hook for home prices
  const homePricesQuery = (enabled: boolean = false) =>
    useQuery({
      queryKey: ['homePrices'],
      queryFn: fetchHomePrices,
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      enabled: enabled,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false
    });

  // --- NEW fetch function for Activity Positions ---
  interface ActivityPositionsApiParams {
    trader_id?: string;
    event_id?: string;
    min_value?: number;
    max_value?: number;
    min_pnl?: number;
    max_pnl?: number;
    market_status?: string;
    trader_tags?: string;
    sortBy?: string;
    sortDesc?: boolean;
    // limit?: number; // API supports limit, default 1000
    // offset?: number;
  }

  const fetchActivityPositions = async (params: ActivityPositionsApiParams) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.set(key, String(value));
      }
    });
    const response = await fetch(`/api/activity-positions?${queryParams.toString()}`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Failed to fetch activity positions: ${response.statusText} ${errorData.message ? `- ${errorData.message}` : ''}`
      );
    }
    return response.json();
  };

  // --- NEW query hook for Activity Positions ---
  const activityPositionsQuery = (
    params: ActivityPositionsApiParams,
    enabled: boolean = true
  ) =>
    useQuery({
      queryKey: ['activityPositions', params],
      queryFn: () => fetchActivityPositions(params),
      enabled: enabled && ready, // Ensure wallet is ready
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: true, // Fetch on mount when enabled
      refetchOnReconnect: false
    });

  // --- NEW fetch function for Activity Trades ---
  interface ActivityTradesApiParams {
    trader_id?: string;
    event_id?: string;
    min_value?: number; // for trade_value_usd
    max_value?: number; // for trade_value_usd
    side?: string;
    trader_tags?: string;
    start_date?: string; // "yyyy-MM-dd"
    end_date?: string; // "yyyy-MM-dd"
    sortBy?: string;
    sortDesc?: boolean;
    limit?: number;
    offset?: number;
  }

  const fetchActivityTrades = async (params: ActivityTradesApiParams) => {
    const searchParams = new URLSearchParams();
    
    if (params.trader_id) searchParams.set('trader_id', params.trader_id);
    if (params.event_id) searchParams.set('event_id', params.event_id);
    if (params.min_value !== undefined) searchParams.set('min_value', String(params.min_value));
    if (params.max_value !== undefined) searchParams.set('max_value', String(params.max_value));
    if (params.side) searchParams.set('side', params.side);
    if (params.trader_tags) searchParams.set('trader_tags', params.trader_tags);
    if (params.start_date) searchParams.set('start_date', params.start_date);
    if (params.end_date) searchParams.set('end_date', params.end_date);
    if (params.sortBy) searchParams.set('sortBy', params.sortBy);
    if (params.sortDesc !== undefined) searchParams.set('sortDesc', String(params.sortDesc));
    if (params.limit !== undefined) searchParams.set('limit', String(params.limit));
    if (params.offset !== undefined) searchParams.set('offset', String(params.offset));
  
    const response = await fetch(`/api/activity-trades?${searchParams.toString()}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Failed to fetch activity trades: ${response.statusText} ${errorData.message ? `- ${errorData.message}` : ''}`
      );
    }
    return response.json();
  };

  // --- NEW query hook for Activity Trades ---
  const activityTradesQuery = (
    params: ActivityTradesApiParams,
    enabled: boolean = true
  ) =>
    useQuery({
      queryKey: ['activityTrades', params],
      queryFn: () => fetchActivityTrades(params),
      enabled: enabled && ready, // Ensure wallet is ready
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: true, // Fetch on mount when enabled
      refetchOnReconnect: false
    });

  // --- NEW fetch function for Activity Transfers ---
  interface ActivityTransfersApiParams {
    trader_id?: string;
    tx_type?: string;
    min_amount?: number;
    max_amount?: number;
    start_date?: string; // "yyyy-MM-dd"
    end_date?: string; // "yyyy-MM-dd"
    trader_tags?: string;
    sortBy?: string;
    sortDesc?: boolean;
  }

  const fetchActivityTransfers = async (params: ActivityTransfersApiParams) => {
    const response = await fetch('/api/activity-transfers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Failed to fetch activity transfers: ${response.statusText} ${errorData.message ? `- ${errorData.message}` : ''}`
      );
    }
    return response.json();
  };

  // --- NEW query hook for Activity Transfers ---
  const activityTransfersQuery = (
    params: ActivityTransfersApiParams,
    enabled: boolean = true
  ) =>
    useQuery({
      queryKey: ['activityTransfers', params],
      queryFn: () => fetchActivityTransfers(params),
      enabled: enabled && ready, // Ensure wallet is ready
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: true, // Fetch on mount when enabled
      refetchOnReconnect: false
    });

  // Add new fetchCombinedMarkets function
  const fetchCombinedMarkets = async (
    searchQuery?: string,
    selectedStatuses?: string[],
    selectedSources?: string[],
    page: number = 1,
    pageSize: number = 100,
    sortBy: string = 'market_open_interest',
    sortOrder: string = 'DESC'
  ) => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('searchQuery', searchQuery);
      if (selectedSources?.length) params.set('selectedSources', selectedSources.join(','));
      if (selectedStatuses?.length) params.set('selectedStatuses', selectedStatuses.join(','));
      params.set('page', String(page));
      params.set('pageSize', String(pageSize));
      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);

      const response = await fetch(`/api/combined-markets?${params.toString()}`);

      if (!response.ok)
        throw new Error('Failed to fetch combined markets data');
      const result = await response.json();
      return {
        data: result.data || [],
        total: result.total || 0,
        page: result.page || 1,
        pageSize: result.pageSize || 100,
        totalPages: result.totalPages || 1,
      };
    } catch (error) {
      console.error('Error fetching combined markets data:', error);
      return { data: [], total: 0, page: 1, pageSize: 100, totalPages: 1 };
    }
  };

  // Add new combinedMarketsQuery
  const combinedMarketsQuery = (
    searchQuery?: string,
    selectedStatuses?: string[],
    selectedSources?: string[],
    page: number = 1,
    pageSize: number = 100,
    sortBy: string = 'market_open_interest',
    sortOrder: string = 'DESC'
  ) =>
    useQuery({
      queryKey: [
        'combinedMarkets',
        searchQuery,
        selectedStatuses,
        selectedSources,
        page,
        pageSize,
        sortBy,
        sortOrder,
      ],
      queryFn: () =>
        fetchCombinedMarkets(
          searchQuery,
          selectedStatuses,
          selectedSources,
          page,
          pageSize,
          sortBy,
          sortOrder
        ),
      staleTime: 1000 * 60 * 15,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: 1,
    });

  const fetchMarketEventPerformers = async (eventId: string) => {
      const response = await fetch('/api/market-performers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_id: eventId })
      });
      if (!response.ok)
        throw new Error('Failed to fetch market event performers');
      return response.json();
    };


  // Add new query hook for market event performers
  const marketEventPerformersQuery = (
    eventId: string,
    enabled: boolean = true
  ) =>
    useQuery({
      queryKey: ['marketEventPerformers', eventId],
      queryFn: () => fetchMarketEventPerformers(eventId),
      enabled: !!eventId && enabled,
      staleTime: 1000 * 60 * 15, // 15 minutes
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: 1
    });

  // Add new fetch function for market metrics
  const fetchMarketMetrics = async () => {
    const response = await fetch('/api/market-metrics', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0'
      }
    });
    if (!response.ok) throw new Error('Failed to fetch market metrics');
    return response.json();
  };

  // Add new query hook for market metrics
  const marketMetricsQuery = (enabled: boolean = true) =>
    useQuery({
      queryKey: ['marketMetrics'],
      queryFn: fetchMarketMetrics,
      enabled: enabled,
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: false,
      retry: 1
    });

  return {
    marketQuery,
    traderPnlQuery,
    creatorDataQuery,
    updateFavorite,
    isUpdatingFavorite,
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
    marketTagsQuery,
    traderTagsQuery,
    marketSummaryQuery,
    marketOpenInterestQuery,
    combinedMarketsQuery,
    availableTagsQuery,
    groupedMarketQuery,
    homeEventsQuery,
    traderPerformanceHighlightsQuery,
    activityPositionsQuery,
    activityTradesQuery,
    activityTransfersQuery,
    homePricesQuery,
    userFavoriteMarketIdsQuery,
    marketEventPerformersQuery,
    marketMetricsQuery,
    walletReady: ready
  };
}
