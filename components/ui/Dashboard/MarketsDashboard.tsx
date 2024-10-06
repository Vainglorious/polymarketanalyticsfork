'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Loader2 } from 'lucide-react';
import { DataTable } from './data-table';
import { columns } from './columns';
import { Tables } from '@/types_db';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import SearchBar from '@/components/ui/Dashboard/SearchBar';
import { format } from 'date-fns';
import TraderFilter from '@/components/ui/Dashboard/TraderFilter';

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
  realized_gain_pct: number;
  unrealized_gain_pct: number;
  question: string;
  question_slug: string;
}

const getData = async (
  selectedEventId: string | null,
  selectedTrader: string | null
) => {
  const res = await fetch('/api/user-markets', {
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

const getEvents = async (query: string) => {
  console.log('Sending query:', query); // Add this line
  const res = await fetch('/api/markets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query })
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  console.log(data);
  return data.data.map(
    (item: { event_title: string; event_id: string; event_slug: string }) => ({
      event_title: item.event_title,
      event_id: item.event_id,
      event_slug: item.event_slug
    })
  );
};

const useFilteredItems = (
  items: Item[],
  selectedEventTitle: string | null,
  selectedTrader: string | null
) => {
  return useMemo(() => {
    return items.filter((item) => {
      const eventMatch =
        selectedEventTitle === 'all' ||
        selectedEventTitle === null ||
        item.event_title === selectedEventTitle;

      const traderMatch =
        selectedTrader === null || item.trader_name === selectedTrader;

      return eventMatch && traderMatch;
    });
  }, [items, selectedEventTitle, selectedTrader]);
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
        trader_id
      }));

    const losses = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 10)
      .map(([trader_name, { value, trader_id }]) => ({
        trader: trader_name,
        value: Number(Math.abs(value).toFixed(2)),
        trader_id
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
        trader_id
      }));

    const losses = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 10)
      .map(([trader_name, { value, trader_id }]) => ({
        trader: trader_name,
        value: Number(Math.abs(value).toFixed(2)),
        trader_id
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

// Add this function to fetch the last updated date
const getLastUpdated = async () => {
  const res = await fetch('/api/last_updated', {
    method: 'GET',
    headers: {
      'Cache-Control': 'no-store'
    }
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const text = await res.text();
  if (!text) {
    throw new Error('Empty response from server');
  }
  return JSON.parse(text);
};

type Event = {
  event_title: string;
  event_id: string;
  event_slug: string;
};

const DEFAULT_EVENT_ID = '903193'; // Presidential Election Winner 2024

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
  const [selectedEventTitle, setSelectedEventTitle] = useState<string>(
    'Presidential Election Winner 2024'
  );
  const [selectedEventId, setSelectedEventId] = useState<string>(
    () => eventId || searchParams.get('event') || DEFAULT_EVENT_ID
  );
  const [selectedEventSlug, setSelectedEventSlug] = useState<string>(
    'presidential-election-winner-2024'
  );
  const [events, setEvents] = useState<
    Array<{ event_title: string; event_id: string; event_slug: string }>
  >([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selectedTrader, setSelectedTrader] = useState<string | null>(
    () => searchParams.get('trader') || null
  );

  // Add this effect to fetch the last updated date
  useEffect(() => {
    const fetchLastUpdated = async () => {
      try {
        const data = await getLastUpdated();
        if (data.data) {
          setLastUpdated(new Date(data.data));
        }
      } catch (error) {
        console.error('Error fetching last updated date:', error);
      }
    };

    fetchLastUpdated();
  }, []);

  useEffect(() => {
    const fetchEvents = async () => {
      setIsLoadingEvents(true);
      try {
        const data = await getEvents(''); // Fetch all events initially
        setEvents([
          {
            event_title: 'Presidential Election Winner 2024',
            event_id: '903193',
            event_slug: 'presidential-election-winner-2024'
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

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const traderMatch =
        !selectedTrader || item.trader_name === selectedTrader;
      return traderMatch;
    });
  }, [items, selectedTrader]);
  const {
    gains: realizedGainsBarChartData,
    losses: realizedLossesBarChartData
  } = useBarChartData(filteredItems, 'realized_gain_usd')();
  const {
    gains: unrealizedGainsBarChartData,
    losses: unrealizedLossesBarChartData
  } = useBarChartData(filteredItems, 'unrealized_gain_usd')();
  const { gains: totalGainsBarChartData, losses: totalLossesBarChartData } =
    useTotalGainsLossesBarChartData(filteredItems)();

  const isSubscribed = !!subscription;

  // Add this function to get the first available price
  const getFirstAvailablePrice = (): Price | null => {
    for (const product of products) {
      const monthlyPrice = product.prices.find(
        (price) => price.interval === 'month'
      );
      if (monthlyPrice) return monthlyPrice;
    }
    return null;
  };

  const BarChartCard = ({
    title,
    data,
    isLoss
  }: {
    title: string;
    data: { trader: string; value: number; trader_id: string }[];
    isLoss: boolean;
  }) => {
    const truncateName = (name: string) => {
      if (name.length <= 12) return name;
      return `${name.slice(0, 4)}...${name.slice(-4)}`;
    };

    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{}}
            className="h-[300px] w-full overflow-x-auto"
          >
            <BarChart
              data={data}
              layout="vertical"
              margin={{
                top: 5,
                right: 60,
                left: 10,
                bottom: 5
              }}
              width={350}
              height={300}
            >
              <XAxis type="number" hide />
              <YAxis
                dataKey="trader"
                type="category"
                width={70}
                tick={(props) => {
                  const { x, y, payload, index } = props;
                  const item = data[index];
                  const truncatedName = truncateName(item.trader);
                  return (
                    <g transform={`translate(${x},${y})`}>
                      <a
                        href={`https://polymarket.com/profile/${item.trader_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <text
                          x={-3}
                          y={0}
                          dy={4}
                          textAnchor="end"
                          fill="hsl(var(--foreground))"
                          fontSize={12}
                          data-title={item.trader} // Add full name as title for hover effect
                        >
                          {truncatedName}
                        </text>
                      </a>
                    </g>
                  );
                }}
              />
              <Bar
                dataKey="value"
                fill={
                  isLoss ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'
                }
                radius={[0, 4, 4, 0]}
                label={{
                  position: 'right',
                  fill: 'hsl(var(--foreground))',
                  fontSize: 12,
                  formatter: (value: number) =>
                    `$${Math.round(value).toLocaleString()}`
                }}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    );
  };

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

  // Modify this part to extract unique traders from items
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
                <p className="text-xs text-white italic mt-4">
                  <a
                    href="https://goldsky.com"
                    className="text-white"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Powered by{' '}
                    <img
                      src="https://goldsky.com/images/favicon.svg"
                      className="h-4 w-4 inline-block"
                      alt="Goldsky"
                    />{' '}
                    Goldsky
                  </a>
                  .
                </p>{' '}
              </div>
            </div>
          </div>
        </div>
      </div>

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
                {/* Bar Charts */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-6">
                  <BarChartCard
                    title="Top 10 Net Profits"
                    data={totalGainsBarChartData}
                    isLoss={false}
                  />
                  <BarChartCard
                    title="Top 10 Net Realized Profits"
                    data={realizedGainsBarChartData}
                    isLoss={false}
                  />
                  <BarChartCard
                    title="Top 10 Net Unrealized Profits"
                    data={unrealizedGainsBarChartData}
                    isLoss={false}
                  />
                  <BarChartCard
                    title="Top 10 Net Losses"
                    data={totalLossesBarChartData}
                    isLoss={true}
                  />
                  <BarChartCard
                    title="Top 10 Net Realized Losses"
                    data={realizedLossesBarChartData}
                    isLoss={true}
                  />
                  <BarChartCard
                    title="Top 10 Net Unrealized Losses"
                    data={unrealizedLossesBarChartData}
                    isLoss={true}
                  />
                </div>

                {/* Data Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>All Trades</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DataTable columns={columns} data={filteredItems} />
                  </CardContent>
                </Card>
              </>
            )}
          </div>
          {/* <span className="text-xs text-gray-400 italic">
            Data updated hourly. Last updated:{' '}
            {lastUpdated ? format(lastUpdated, 'PPp') : 'N/A'} U.S. MT.
          </span> */}
        </div>
      </div>
    </main>
  );
}

export default MarketsDashboard;
