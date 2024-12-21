'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { SortingState } from '@tanstack/react-table';
import { Tables } from '@/types_db';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/Card';
import { DataTable } from '@/components/ui/Dashboard/Charts/DataTable';
import { MarketColumns } from '@/components/ui/Dashboard/Pages/Markets/MarketColumns';
import { ChartContainer } from '@/components/ui/Chart';
import { Button } from '@/components/ui/Button/Button';
import SearchBar from '@/components/ui/Dashboard/Filters/SearchBar';
import TraderFilter from '@/components/ui/Dashboard/Filters/TraderFilter';
import { BarChartCard } from '@/components/ui/Dashboard/Charts/BarChartCard';
import { Citations } from '@/components/ui/Dashboard/Common/Citations';

type Price = Tables<'prices'>;

export interface Item {
  trader: string;
  trader_name: string;
  event_title: string;
  event_slug: string;
  current_shares: number;
  current_value: number;
  invested_usd: number;
  realized_gain_usd: number;
  unrealized_gain_usd: number;
  overall_gain_usd: number;
  question: string;
}

// Add this interface near the top of the file
interface Event {
  event_title: string;
  event_id: string;
  event_slug: string;
}

// Add this new interface near the top with other interfaces
interface TopHolder {
  question: string;
  event_title: string;
  total_shares: number;
  unique_traders: number;
  holders: Array<{
    trader: string;
    trader_id: string;
    shares: number;
    percentage: number;
  }>;
}

const getData = async (
  selectedEventId: string | null,
  selectedTrader: string | null
) => {
  const res = await fetch('/api/markets-positions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      event_id: selectedEventId,
      trader_name: selectedTrader
    })
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  return data;
};

const getEvents = async (query: string = '', eventId?: string) => {
  const res = await fetch('/api/markets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query, eventId })
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  return data.data.map(
    (item: { event_title: string; event_id: string; event_slug: string }) => ({
      event_title: item.event_title,
      event_id: item.event_id,
      event_slug: item.event_slug
    })
  );
};

const getTopHolders = async (eventId: string) => {
  const res = await fetch('/api/market-holders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ event_id: eventId })
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  return data.data;
};

const useBarChartData = (
  filteredItems: Item[],
  gainType: 'realized_gain_usd' | 'unrealized_gain_usd'
) => {
  return useCallback(() => {
    const netByTrader = filteredItems.reduce(
      (
        acc: Record<string, { value: number; trader_id: string }>,
        item: Item
      ) => {
        if (!acc[item.trader_name]) {
          acc[item.trader_name] = { value: 0, trader_id: item.trader };
        }
        acc[item.trader_name].value += Number(item[gainType]);
        return acc;
      },
      {} as Record<string, { value: number; trader_id: string }>
    );

    const sortedData = Object.entries(netByTrader).sort(
      (a, b) => Math.abs(b[1].value) - Math.abs(a[1].value)
    );

    const gains = sortedData
      .filter(([_, { value }]) => value > 0)
      .slice(0, 10)
      .map(([trader_name, { value, trader_id }]) => ({
        trader: trader_name,
        value: Number(value.toFixed(2)),
        trader_id: trader_id
      }));

    const losses = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 10)
      .map(([trader_name, { value, trader_id }]) => ({
        trader: trader_name,
        value: Number(Math.abs(value).toFixed(2)),
        trader_id: trader_id
      }));

    return { gains, losses };
  }, [filteredItems, gainType]);
};

const useTotalGainsLossesBarChartData = (filteredItems: Item[]) => {
  return useCallback(() => {
    const totalByTrader = filteredItems.reduce(
      (
        acc: Record<string, { value: number; trader_id: string }>,
        item: Item
      ) => {
        if (!acc[item.trader_name]) {
          acc[item.trader_name] = { value: 0, trader_id: item.trader };
        }
        acc[item.trader_name].value +=
          Number(item.realized_gain_usd) + Number(item.unrealized_gain_usd);
        return acc;
      },
      {} as Record<string, { value: number; trader_id: string }>
    );

    const sortedData = Object.entries(totalByTrader).sort(
      (a, b) => Math.abs(b[1].value) - Math.abs(a[1].value)
    );

    const gains = sortedData
      .filter(([_, { value }]) => value > 0)
      .slice(0, 10)
      .map(([trader_name, { value, trader_id }]) => ({
        trader: trader_name,
        value: Number(value.toFixed(2)),
        trader_id: trader_id
      }));

    const losses = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 10)
      .map(([trader_name, { value, trader_id }]) => ({
        trader: trader_name,
        value: Number(Math.abs(value).toFixed(2)),
        trader_id: trader_id
      }));

    return { gains, losses };
  }, [filteredItems]);
};

type Subscription = Tables<'subscriptions'>;
type Product = Tables<'products'>;
type ProductWithPrices = Product & { prices: Price[] };
interface PriceWithProduct extends Price {
  products: Product | null;
}
interface SubscriptionWithProduct extends Subscription {
  prices: PriceWithProduct | null;
}

interface MarketsDashboardProps {
  subscription: SubscriptionWithProduct | null;
  products: ProductWithPrices[];
  handleStripeCheckout: (price: Price) => Promise<void>;
  priceIdLoading: string | undefined;
  eventId?: string;
}

const DEFAULT_EVENT_ID = '903691'; // Presidential Election Winner 2024

export function MarketsDashboard({
  subscription,
  products,
  handleStripeCheckout,
  priceIdLoading,
  eventId
}: MarketsDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Item[]>([]);
  const [selectedEventTitle, setSelectedEventTitle] =
    useState<string>('Search...');
  const [selectedEventId, setSelectedEventId] = useState<string>(
    () => eventId || searchParams.get('event') || DEFAULT_EVENT_ID
  );
  const [selectedEventSlug, setSelectedEventSlug] = useState<string>('');
  const [events, setEvents] = useState<
    Array<{ event_title: string; event_id: string; event_slug: string }>
  >([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(true);
  const [selectedTrader, setSelectedTrader] = useState<string | null>(
    () => searchParams.get('trader') || null
  );

  const [sorting, setSorting] = useState<SortingState>([
    { id: 'current_value', desc: true }
  ]);

  const [showAllCharts, setShowAllCharts] = useState(false);
  const [marketsSorting, setMarketsSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);

  const [topHolders, setTopHolders] = useState<TopHolder[]>([]);

  useEffect(() => {
    const fetchEventDetails = async () => {
      if (selectedEventId) {
        try {
          const [eventDetails] = await getEvents('', selectedEventId);
          if (eventDetails) {
            setSelectedEventTitle(eventDetails.event_title);
            setSelectedEventSlug(eventDetails.event_slug);
          } else {
            console.error('No event details found for the given ID');
          }
        } catch (error) {
          console.error('Error fetching event details:', error);
        }
      }
    };

    fetchEventDetails();
  }, [selectedEventId]);

  useEffect(() => {
    const fetchEvents = async () => {
      setIsLoadingEvents(true);
      try {
        const data = await getEvents(''); // Fetch all events initially
        setEvents([
          {
            event_title: 'Will Bitcoin hit $100k in 2024?',
            event_id: '903691',
            event_slug: 'will-bitcoin-hit-100k-in-2024'
          },
          ...data
        ]);
      } catch (error) {
        console.error('Error fetching events:', error);
      } finally {
        setIsLoadingEvents(false);
      }
    };

    fetchEvents();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingMarkets(true);
      try {
        const data = await getData(selectedEventId, selectedTrader);
        setItems(data.data);
      } catch (error) {
        console.error('Error fetching market data:', error);
      } finally {
        setIsLoadingMarkets(false);
      }
    };

    fetchData();
  }, [selectedEventId, selectedTrader]);

  useEffect(() => {
    const fetchTopHolders = async () => {
      if (selectedEventId) {
        try {
          const data = await getTopHolders(selectedEventId);
          setTopHolders(data);
        } catch (error) {
          console.error('Error fetching top holders:', error);
        }
      }
    };

    fetchTopHolders();
  }, [selectedEventId]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const traderMatch =
        !selectedTrader || item.trader_name === selectedTrader;
      return traderMatch;
    });
  }, [items, selectedTrader]);
  const {} = useBarChartData(filteredItems, 'realized_gain_usd')();
  const {} = useBarChartData(filteredItems, 'unrealized_gain_usd')();
  const { gains: totalGainsBarChartData, losses: totalLossesBarChartData } =
    useTotalGainsLossesBarChartData(filteredItems)();

  const isSubscribed = !!subscription;

  const handleSearch = useCallback(async (query: string) => {
    setIsLoadingEvents(true);
    try {
      const eventsData = await getEvents(query);
      setEvents(eventsData);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setIsLoadingEvents(false);
    }
  }, []);

  const handleEventSelect = useCallback(
    (eventTitle: string, eventId: string, eventSlug: string) => {
      setSelectedEventTitle(eventTitle);
      setSelectedEventId(eventId);
      setSelectedEventSlug(eventSlug);
      router.push(`/markets?event=${eventId}`, { scroll: false });
    },
    [router]
  );

  const traders = useMemo(() => {
    const uniqueTraders = new Set(items.map((item) => item.trader_name));
    return Array.from(uniqueTraders);
  }, [items]);

  const handleTraderSelect = useCallback(
    (trader: string | null) => {
      setSelectedTrader(trader);
      const newSearchParams = new URLSearchParams(searchParams);
      if (trader) {
        newSearchParams.set('trader', trader);
      } else {
        newSearchParams.delete('trader');
      }
      router.push(`/markets?${newSearchParams.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  const calculateTopHolders = (items: Item[]) => {
    const positionHolders: Record<
      string,
      Record<
        string,
        {
          holders: { trader: string; shares: number; percentage: number }[];
          totalShares: number;
          uniqueTraders: number;
        }
      >
    > = {};

    items.forEach((item) => {
      if (!positionHolders[item.question]) {
        positionHolders[item.question] = {};
      }
      if (!positionHolders[item.question][item.event_title]) {
        positionHolders[item.question][item.event_title] = {
          holders: [],
          totalShares: 0,
          uniqueTraders: 0
        };
      }
      const position = positionHolders[item.question][item.event_title];

      if (Number(item.current_shares) > 0) {
        position.totalShares += Number(item.current_shares);
      }

      const existingTrader = position.holders.find(
        (holder) => holder.trader === item.trader_name
      );
      if (existingTrader) {
        existingTrader.shares += Number(item.current_shares) || 0;
      } else {
        position.holders.push({
          trader: item.trader_name,
          shares: Number(item.current_shares) || 0,
          percentage: 0
        });
      }
    });

    // Calculate percentages and sort
    Object.values(positionHolders).forEach((positions) => {
      Object.values(positions).forEach((position) => {
        position.holders = position.holders
          .filter((holder) => holder.shares > 0)
          .map((holder) => ({
            ...holder,
            percentage: (holder.shares / position.totalShares) * 100
          }))
          .sort((a, b) => b.percentage - a.percentage)
          .slice(0, 5);

        position.uniqueTraders = position.holders.length;
      });
    });

    return positionHolders;
  };

  const TopHoldersBarChart = ({
    data,
    question,
    position,
    totalShares,
    uniqueTraders
  }: {
    data: {
      trader: string;
      trader_id: string;
      shares: number;
      percentage: number;
    }[];
    question: string;
    position: string;
    totalShares: number;
    uniqueTraders: number;
  }) => {
    const chartData = data.map((item) => ({
      trader: item.trader,
      trader_id: item.trader_id,
      value: item.percentage
    }));

    return (
      <BarChartCard
        title={question}
        subtitle={`Total Shares: ${Math.round(totalShares).toLocaleString()} | Unique Traders: ${uniqueTraders.toLocaleString()}`}
        data={chartData}
        isLoss={false}
        isMarketDashboard={true}
        isPercentage={true}
        barColor="#1652F0"
      />
    );
  };

  return (
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#1652F0' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6">
              <div className="flex flex-col">
                <h1 className="text-3xl font-bold text-white mb-2 sm:mb-0">
                  Market Scoreboard
                </h1>
                <p className="text-xl text-muted-foreground font-light my-4 text-white">
                  Top winners and losers with realized & unrealized gains/losses
                  for every market on Polymarket.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Citations />

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            {/* Event Search */}
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mb-6">
              <div className="flex items-center space-x-2">
                <SearchBar
                  onSearch={handleSearch}
                  onSelect={(event: string | Event) => {
                    if (typeof event === 'string') {
                      const selectedEvent = events.find(
                        (e) => e.event_title === event
                      );
                      if (selectedEvent) {
                        handleEventSelect(
                          selectedEvent.event_title,
                          selectedEvent.event_id,
                          selectedEvent.event_slug
                        );
                      }
                    } else {
                      handleEventSelect(
                        event.event_title,
                        event.event_id,
                        event.event_slug
                      );
                    }
                  }}
                  isLoading={isLoadingEvents}
                  traders={events.map((event) => ({
                    trader_name: event.event_title,
                    trader_id: event.event_id
                  }))}
                  isSubscribed={true}
                  selectedTraderName={selectedEventTitle}
                  isHomePage={false}
                />
              </div>
              <div className="flex items-center space-x-2 col-span-2">
                <a
                  href={`https://polymarket.com/event/${selectedEventSlug}`}
                  className="px-4 py-2 text-white rounded flex items-center"
                  style={{ backgroundColor: '#1652F0' }}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="/polymarket.svg"
                    alt="Polymarket"
                    className="h-6 w-6 mr-2"
                  />
                  View on Polymarket
                </a>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
                <p className="text-sm font-bold text-black flex items-center justify-start sm:justify-center mb-2 sm:mb-0">
                  Popular:
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`/markets?event=14034`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    Trump Administration
                  </a>
                  <a
                    href={`/markets?event=11439`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    Super Bowl Winner
                  </a>
                  <a
                    href={`/markets?event=12585`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    Champions League Winner
                  </a>
                  <a
                    href={`/markets?event=903691`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    BTC $100k in 2024
                  </a>
                  <a
                    href={`/markets?event=903193`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    U.S. Presidential Election Winner
                  </a>
                </div>
              </div>
            </div>

            {/* Trader Filter */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <div>
                <TraderFilter
                  traders={traders}
                  selectedTrader={selectedTrader}
                  onSelect={handleTraderSelect}
                />
              </div>
            </div>

            {/* Loading state and charts */}
            {isLoadingMarkets ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-blue-500" />
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold mb-4 text-black">
                  Winners & Losers
                </h2>
                {/* Bar Charts */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                  <BarChartCard
                    title="Top 10 Winners"
                    subtitle="Largest total realized and unrealized profits by trader"
                    data={totalGainsBarChartData}
                    isLoss={false}
                    isMarketDashboard={true}
                    selectedEventTitle={selectedEventTitle}
                  />
                  <BarChartCard
                    title="Top 10 Losers"
                    subtitle="Largest total realized and unrealized losses by trader"
                    data={totalLossesBarChartData}
                    isLoss={true}
                    isMarketDashboard={true}
                    selectedEventTitle={selectedEventTitle}
                  />
                </div>

                {/* Top Holders Bar Charts */}
                <div className="mt-6">
                  <h2 className="text-2xl font-bold mb-4 text-black">
                    Largest Holders
                  </h2>
                  {topHolders && topHolders.length > 0 ? (
                    <>
                      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-2">
                        {topHolders
                          .map((position, index) => (
                            <div
                              key={`${position.question}`}
                              className={
                                index >= 2 && !showAllCharts ? 'hidden' : ''
                              }
                            >
                              <TopHoldersBarChart
                                data={position.holders.map((holder) => ({
                                  trader: holder.trader,
                                  trader_id: holder.trader_id,
                                  shares: holder.shares,
                                  percentage: holder.percentage
                                }))}
                                question={position.question}
                                position={position.event_title}
                                totalShares={position.total_shares}
                                uniqueTraders={position.unique_traders}
                              />
                            </div>
                          ))
                          .slice(0, showAllCharts ? undefined : 2)}
                      </div>
                      {(topHolders.length > 2 && (
                        <div className="mt-4 text-center">
                          <Button
                            onClick={() => setShowAllCharts(!showAllCharts)}
                            className="bg-blue-500 text-white mb-6"
                          >
                            {showAllCharts
                              ? '- Show Less Positions'
                              : '+ Show All Positions'}
                          </Button>
                        </div>
                      )) || (
                        <>
                          <br />
                        </>
                      )}
                    </>
                  ) : (
                    <div className="flex justify-center items-center h-64">
                      <Loader2 className="h-32 w-32 animate-spin text-blue-500" />
                    </div>
                  )}
                </div>

                {/* Data Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>Trader Positions</CardTitle>
                    <CardDescription>
                      Shows top 10,000 trader positions by absolute PnL value.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <DataTable
                      columns={MarketColumns}
                      data={filteredItems}
                      sorting={marketsSorting}
                      onSortingChange={setMarketsSorting}
                    />
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default MarketsDashboard;
