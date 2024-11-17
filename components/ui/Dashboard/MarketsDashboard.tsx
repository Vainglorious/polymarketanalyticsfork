'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Loader2 } from 'lucide-react';
import { DataTable } from './data-table';
import { marketColumns } from './market-columns'; // Use marketColumns instead of columns
import { Tables } from '@/types_db';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import SearchBar from './SearchBar';
import TraderFilter from './TraderFilter';
import { SortingState } from '@tanstack/react-table';
import { Button } from '../Button/Button';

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
  return data.data.map(
    (item: { event_title: string; event_id: string; event_slug: string }) => ({
      event_title: item.event_title,
      event_id: item.event_id,
      event_slug: item.event_slug
    })
  );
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

  useEffect(() => {
    const fetchEventDetails = async () => {
      if (selectedEventId) {
        try {
          const response = await fetch('/api/markets', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ eventId: selectedEventId })
          });
          const data = await response.json();
          if (data.data && data.data.length > 0) {
            const eventDetails = data.data[0];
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
      return `${name.slice(0, 11)}...`;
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
                left: 25,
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

    Object.keys(positionHolders).forEach((question) => {
      Object.keys(positionHolders[question]).forEach((position) => {
        const { holders, totalShares } = positionHolders[question][position];

        const uniqueTraders = new Set(
          holders
            .filter((holder) => holder.shares > 0)
            .map((holder) => holder.trader)
        ).size;

        positionHolders[question][position].uniqueTraders = uniqueTraders;

        if (totalShares > 0) {
          positionHolders[question][position].holders = holders
            .filter((holder) => holder.shares > 0)
            .map((holder) => ({
              ...holder,
              percentage: (holder.shares / totalShares) * 100
            }))
            .sort((a, b) => b.percentage - a.percentage)
            .slice(0, 5);
        } else {
          positionHolders[question][position].holders = [];
        }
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
    data: { trader: string; shares: number; percentage: number }[];
    question: string;
    position: string;
    totalShares: number;
    uniqueTraders: number;
  }) => {
    const truncateName = (name: string) => {
      if (name.length <= 12) return name;
      return `${name.slice(0, 11)}...`;
    };

    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-md font-normal">{question}</CardTitle>
          <div className="text-sm text-muted-foreground">
            <p>Total Shares: {Math.round(totalShares).toLocaleString()}</p>
            <p>Unique Traders: {uniqueTraders.toLocaleString()}</p>
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{}}
            className="h-[300px] w-full overflow-x-auto"
          >
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 5, right: 60, left: 25, bottom: 5 }}
              width={350}
              height={300}
            >
              <XAxis type="number" domain={[0, 100]} />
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
                      <text
                        x={-3}
                        y={0}
                        dy={4}
                        textAnchor="end"
                        fill="hsl(var(--foreground))"
                        fontSize={12}
                        data-title={item.trader}
                      >
                        {truncatedName}
                      </text>
                    </g>
                  );
                }}
              />
              <Bar
                dataKey="percentage"
                fill="hsl(var(--primary))"
                radius={[0, 4, 4, 0]}
                label={{
                  position: 'right',
                  fill: 'hsl(var(--foreground))',
                  fontSize: 12,
                  formatter: (value: number) =>
                    value < 0.01 ? '<0.01%' : `${value.toFixed(1)}%`
                }}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    );
  };

  const topHolders = useMemo(
    () => calculateTopHolders(filteredItems),
    [filteredItems]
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

            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
                <p className="text-sm font-bold text-black flex items-center justify-start sm:justify-center mb-2 sm:mb-0">
                  Popular:
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`/markets?event=903691`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    BTC $100k in 2024
                  </a>
                  <a
                    href={`/markets?event=14034`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    Trump Administration
                  </a>
                  <a
                    href={`/markets?event=903193`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    U.S. Presidential Election Winner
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
                    title="Top 10 Net Profits"
                    data={totalGainsBarChartData}
                    isLoss={false}
                  />
                  <BarChartCard
                    title="Top 10 Net Losses"
                    data={totalLossesBarChartData}
                    isLoss={true}
                  />
                </div>

                {/* Top Holders Bar Charts */}
                <div className="mt-6">
                  <h2 className="text-2xl font-bold mb-4 text-black">
                    Largest Holders by Position
                  </h2>
                  <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-2">
                    {Object.entries(topHolders)
                      .flatMap(([question, positions]) =>
                        Object.entries(positions).map(
                          (
                            [position, { holders, totalShares, uniqueTraders }],
                            index,
                            array
                          ) => (
                            <div
                              key={`${question}-${position}`}
                              className={
                                index >= 2 && !showAllCharts ? 'hidden' : ''
                              }
                            >
                              <TopHoldersBarChart
                                data={holders}
                                question={question}
                                position={position}
                                totalShares={totalShares}
                                uniqueTraders={uniqueTraders}
                              />
                            </div>
                          )
                        )
                      )
                      .slice(0, showAllCharts ? undefined : 2)}
                  </div>
                  {Object.keys(topHolders).length > 1 && (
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
                  )}
                </div>

                {/* Data Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>Top 100 Positions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DataTable
                      columns={marketColumns}
                      data={filteredItems}
                      sorting={sorting}
                      onSortingChange={setSorting}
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
