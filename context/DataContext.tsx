'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePrivy } from '@privy-io/react-auth';
import { MarketStats, PriceData, FavoriteParams } from '@/utils/types';
import { toast } from '@/components/ui/Toasts/use-toast';
import { SortingState } from '@tanstack/react-table';

// Interface for individual price points from the new API for Featured Markets
interface FeaturedPricePoint {
  dttm: string; // ISO string
  price: number;
  outcomeName: string;
  source: string;
  market: string;
}

// Type for the structured response from the new API for Featured Markets
// Record<marketTitle, PricePoint[]>
// e.g. { "NBA Champion..." : [PricePoint, PricePoint], ... }
type FeaturedMarketPricesResponse = Record<string, FeaturedPricePoint[]>;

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

interface TerminalApiFilters {
  selectedEvents?: string[];
  selectedMarkets?: string[];
  selectedOutcomes?: string[];
  selectedStatus?: 'all' | 'active' | 'inactive';
  searchTags?: string[];
  selectedTags?: string[];
  priceRange?: [number, number];
  changeRange?: [number, number];
  startDateRange?: [string | null, string | null]; // Use strings for API
  endDateRange?: [string | null, string | null]; // Use strings for API
}

interface TerminalApiParams extends TerminalApiFilters {
  limit?: number;
  offset?: number;
  sorting?: SortingState;
}

// Interface for Price Changes API
interface PriceChange {
  event_id: string;
  market_id: string;
  question: string;
  outcome: string;
  outcome_price: number;
  one_day_price_change: number;
  one_day_price_pct_change: number;
  tags: string | null;
  icon: string | null;
}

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
              queryClient.setQueryData(['priceData', user?.id], value);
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

  const fetchMarketData = async (searchQuery?: string) => {
    try {
      // Fetch public market data first
      const marketsRes = await fetch('/api/markets-dashboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchQuery })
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

  const marketQuery = (enabled: boolean = false, searchQuery?: string) =>
    useQuery({
      queryKey: ['marketData', user?.id, searchQuery],
      queryFn: () => fetchMarketData(searchQuery),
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
    includeFavoritesOnly?: boolean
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

      const tradersResponse = await fetchWithRetry(
        endpoint,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        },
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
    totalPositionsRange?: [number, number],
    tag?: string,
    selectedTraderTags?: string[],
    includeFavoritesOnly?: boolean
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
        includeFavoritesOnly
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
          includeFavoritesOnly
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

  // --- NEW fetch function for the dedicated creators API route ---
  const fetchCreatorDashboardData = async (
    searchQuery?: string,
    sorting?: SortingState
  ) => {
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

      // Fetch aggregated creator data from the new endpoint
      const creatorsResPromise = fetchWithRetry(
        '/api/creators-dashboard',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ searchQuery, sorting }) // Pass search and sort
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

  // --- MODIFIED creatorDataQuery to use the new fetch function and expect SortingState ---
  const creatorDataQuery = (
    searchQuery?: string,
    sorting?: SortingState,
    enabled: boolean = false
  ) =>
    useQuery({
      // Update queryKey
      queryKey: ['creatorDashboardData', user?.id, searchQuery, sorting],
      // Use the new fetch function
      queryFn: () => fetchCreatorDashboardData(searchQuery, sorting),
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

  // Updated fetchMarketsTerminal function
  const fetchMarketsTerminal = async (params: TerminalApiParams) => {
    try {
      const token = await getAccessToken(); // Needed for potential future auth checks

      // Fetch favorites first to merge later (optional, could be done client-side too)
      const favoritesResPromise = user?.id
        ? fetch(`/api/favorites/prices?userId=${user.id}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            }
          }).catch((err) => {
            console.error('Failed to fetch favorite prices:', err);
            return null; // Return null on fetch error
          })
        : Promise.resolve(null); // Resolve null if no user

      const terminalResPromise = fetchWithRetry(
        '/api/markets-terminal',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params) // Send all filters/params in the body
        },
        'Failed to fetch terminal data'
      );

      // Wait for both requests
      const [terminalRes, favoritesRes] = await Promise.all([
        terminalResPromise,
        favoritesResPromise
      ]);

      // Handle potential null favorite response
      const favoritesJson = favoritesRes
        ? await favoritesRes.json().catch(() => []) // Parse if response exists
        : []; // Empty array if no response/user

      // Now parse terminal response and check status
      const terminalJson = await terminalRes.json();
      if (!terminalRes.ok) {
        throw new Error(terminalJson.error || 'Failed to fetch terminal data');
      }

      const favoriteSet = new Set(
        favoritesJson.map((fav: { priceId: string }) => fav.priceId)
      );

      // Process prices and add isFavorite flag
      const processedData =
        terminalJson.data?.map((item: any) => ({
          ...item,
          // Keep dates as strings from API
          isFavorite: favoriteSet.has(item.token_id)
        })) || [];

      return {
        data: processedData,
        totalCount: terminalJson.totalCount || 0
      };
    } catch (error) {
      console.error('Error fetching terminal data:', error);
      return { data: [], totalCount: 0 }; // Return default structure on error
    }
  };

  // Updated marketsTerminalQuery hook
  const marketsTerminalQuery = (params: TerminalApiParams) =>
    useQuery({
      // Include all params in the query key to trigger refetch on change
      queryKey: ['marketsTerminal', params, user?.id],
      queryFn: () => fetchMarketsTerminal(params),
      enabled: true, // Enable automatic fetching on mount
      staleTime: 1000 * 60 * 5, // Reduce stale time to 5 mins
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      retry: 1,
      placeholderData: (previousData) => previousData // Keep previous data while loading new data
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

  // Add new fetch function for terminal filter options
  const fetchTerminalFilterOptions = async () => {
    const response = await fetchWithRetry(
      '/api/terminal-filter-options',
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      },
      'Failed to fetch terminal filter options'
    );
    return response.json();
  };

  // Add new query hook for terminal filter options
  const terminalFilterOptionsQuery = (enabled: boolean = true) =>
    useQuery({
      queryKey: ['terminalFilterOptions'],
      queryFn: fetchTerminalFilterOptions,
      enabled: enabled,
      staleTime: 1000 * 60 * 60, // 1 hour (options don't change often)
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
        fetch('/api/traders-available-tags', {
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

  // --- NEW fetch function for Featured Market Prices ---
  const fetchFeaturedMarketPrices = async (
    marketTitles?: string[]
  ): Promise<FeaturedMarketPricesResponse> => {
    try {
      let apiUrl = '/api/featured-market-prices';
      if (marketTitles && marketTitles.length > 0) {
        apiUrl += `?titles=${marketTitles.map(encodeURIComponent).join(',')}`;
      }

      const response = await fetch(apiUrl);
      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: 'Failed to fetch featured market prices' }));
        throw new Error(
          errorData.error || 'Failed to fetch featured market prices'
        );
      }
      const data: FeaturedMarketPricesResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching featured prices:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(
        'An unknown error occurred while fetching featured market prices'
      );
    }
  };

  // --- NEW query hook for Featured Market Prices ---
  const featuredMarketPricesQuery = (
    marketTitles?: string[],
    enabled: boolean = true
  ) =>
    useQuery<FeaturedMarketPricesResponse, Error>({
      queryKey: ['featuredMarketPrices', marketTitles],
      queryFn: () => fetchFeaturedMarketPrices(marketTitles),
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      enabled: enabled,
      refetchOnWindowFocus: false,
      refetchOnMount: true, // Fetch on mount
      refetchOnReconnect: false
    });

  // --- NEW fetch function for Home Events ---
  const fetchHomeEvents = async (
    type: 'endingSoon' | 'newMarkets'
  ): Promise<HomeEvent[]> => {
    try {
      const response = await fetch(`/api/home-events?type=${type}`);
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
    enabled: boolean = true
  ) =>
    useQuery<HomeEvent[], Error>({
      queryKey: ['homeEvents', type],
      queryFn: () => fetchHomeEvents(type),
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

  // --- NEW fetch function for Price Changes (Gainers/Losers) ---
  const fetchPriceChanges = async (
    type: 'gainers' | 'losers',
    tag?: string | null
  ): Promise<PriceChange[]> => {
    try {
      let url = `/api/price-changes?type=${type}`;
      if (tag && tag !== 'All') {
        url += `&tag=${encodeURIComponent(tag)}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: `Failed to fetch price ${type}` }));
        throw new Error(errorData.error || `Failed to fetch price ${type}`);
      }
      const data: PriceChange[] = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching price ${type}:`, error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`An unknown error occurred while fetching price ${type}`);
    }
  };

  // --- NEW query hook for Price Changes ---
  const priceChangesQuery = (
    type: 'gainers' | 'losers',
    tag?: string | null,
    enabled: boolean = true
  ) =>
    useQuery<PriceChange[], Error>({
      queryKey: ['priceChanges', type, tag],
      queryFn: () => fetchPriceChanges(type, tag),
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
      '/api/traders-unique-tags',
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      },
      'Failed to fetch unique trader tags'
    );
    return response.json();
  };

  // Add new query hook for unique trader tags
  const uniqueTraderTagsQuery = (enabled: boolean = true) =>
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
    const response = await fetch('/api/activity-positions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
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
      enabled: enabled && ready, // Ensure Privy is ready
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
    // limit?: number; // API supports limit, default 1000
    // offset?: number;
  }

  const fetchActivityTrades = async (params: ActivityTradesApiParams) => {
    const response = await fetch('/api/activity-trades', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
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
      enabled: enabled && ready, // Ensure Privy is ready
      staleTime: 1000 * 60 * 15, // 15 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: true, // Fetch on mount when enabled
      refetchOnReconnect: false
    });

  return {
    marketQuery,
    priceQuery,
    traderPnlQuery,
    creatorDataQuery,
    tagDataQuery,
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
    availableTraderTagsQuery,
    uniqueTraderTagsQuery,
    terminalFilterOptionsQuery,
    marketsTerminalQuery,
    marketSummaryQuery,
    marketOpenInterestQuery,
    combinedMarketsQuery,
    availableTagsQuery,
    fetchGroupedMarketData,
    groupedMarketQuery,
    featuredMarketPricesQuery,
    homeEventsQuery,
    traderPerformanceHighlightsQuery,
    priceChangesQuery,
    activityPositionsQuery,
    activityTradesQuery,
    privyReady: ready // Expose Privy's ready state
  };
}
