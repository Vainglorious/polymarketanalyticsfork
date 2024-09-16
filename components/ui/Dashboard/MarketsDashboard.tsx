'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { DollarSignIcon, CalculatorIcon, Loader2 } from 'lucide-react';
import { DataTable } from './data-table';
import { columns } from './columns';
import { Tables } from '@/types_db';
import SummaryCard from './SummaryCard';
import PieChartCard from './PieChartCard';
import { ChartConfig } from './chart';
import SearchBar from './SearchBar';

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

const getData = async (selectedEventTitle: string | null) => {
  const res = await fetch('/api/user-markets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ event_title: selectedEventTitle })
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

const useFilteredItems = (items: Item[], selectedEventTitle: string | null) => {
  return useMemo(() => {
    return items.filter((item) => {
      return (
        selectedEventTitle === 'all' ||
        selectedEventTitle === null ||
        item.event_title === selectedEventTitle
      );
    });
  }, [items, selectedEventTitle]);
};

const pieChartConfigGains = {
  value: {
    label: 'Realized Gains'
  }
} satisfies ChartConfig;

const pieChartConfigLosses = {
  value: {
    label: 'Realized Losses'
  }
} satisfies ChartConfig;

const usePieData = (
  filteredItems: Item[],
  gainType: string,
  isLoss: boolean = false
) => {
  return useCallback(() => {
    const gainsByQuestion = filteredItems.reduce(
      (acc: Record<string, number>, item: Item) => {
        if (!acc[item.event_title]) {
          acc[item.event_title] = 0;
        }
        const value = item[gainType as keyof Item] as number;
        if ((isLoss && value < 0) || (!isLoss && value > 0)) {
          acc[item.event_title] += Math.abs(value);
        }
        return acc;
      },
      {} as Record<string, number>
    );

    return Object.entries(gainsByQuestion)
      .filter(([_, value]) => value > 0)
      .sort((a, b) => b[1] - a[1]) // Sort by value in descending order
      .map(([question, value], index) => ({
        question,
        value,
        fill: isLoss
          ? `hsl(var(--chart-loss-${(index % 5) + 1}))`
          : `hsl(var(--chart-gain-${(index % 5) + 1}))`
      }));
  }, [filteredItems, gainType, isLoss]);
};

const useTotalGains = (filteredItems: Item[], gainType: string) => {
  return useMemo(() => {
    return filteredItems.reduce(
      (acc: number, item: Item) => acc + Number(item[gainType as keyof Item]),
      0
    );
  }, [filteredItems, gainType]);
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

interface DashboardProps {
  subscription: SubscriptionWithProduct | null;
  products: ProductWithPrices[];
  handleStripeCheckout: (price: Price) => Promise<void>;
  priceIdLoading: string | undefined;
}

// Add this function to fetch the last updated date
const getLastUpdated = async () => {
  const res = await fetch('/api/last_updated');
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

export function MarketsDashboard({
  subscription,
  products,
  handleStripeCheckout,
  priceIdLoading
}: DashboardProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedEventTitle, setSelectedEventTitle] = useState<string>(
    'Presidential Election Winner 2024'
  );
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [selectedEventSlug, setSelectedEventSlug] = useState<string>(
    'presidential-election-winner-2024'
  );
  const [events, setEvents] = useState<
    Array<{ event_title: string; event_id: string; event_slug: string }>
  >([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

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
            event_id: '',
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
        const data = await getData(selectedEventTitle);
        setItems(data.data);
      } catch (error) {
        console.error('Error fetching market data:', error);
      } finally {
        setIsLoadingMarkets(false);
      }
    };

    fetchData();
  }, [selectedEventTitle]);

  const filteredItems = useFilteredItems(items, selectedEventTitle);
  const realizedGainsPieChartData = usePieData(
    filteredItems,
    'realized_gain_usd',
    false
  )();
  const realizedLossesPieChartData = usePieData(
    filteredItems,
    'realized_gain_usd',
    true
  )();
  const unrealizedGainsPieChartData = usePieData(
    filteredItems,
    'unrealized_gain_usd',
    false
  )();
  const unrealizedLossesPieChartData = usePieData(
    filteredItems,
    'unrealized_gain_usd',
    true
  )();
  const totalRealizedGains = useTotalGains(filteredItems, 'realized_gain_usd');
  const totalUnrealizedGains = useTotalGains(
    filteredItems,
    'unrealized_gain_usd'
  );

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

  const totalGains = totalRealizedGains + totalUnrealizedGains;

  const totalWinsPieChartData = [
    ...realizedGainsPieChartData,
    ...unrealizedGainsPieChartData
  ];

  const totalLossesPieChartData = [
    ...realizedLossesPieChartData,
    ...unrealizedLossesPieChartData
  ];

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

  return (
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#1652F0' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6">
              <div className="flex flex-col">
                <h1 className="text-3xl font-bold text-white mb-2 sm:mb-0">
                  Trader Performance
                </h1>
                <p className="text-xl text-muted-foreground font-light my-4 text-white">
                  Complete bet history with realized & unrealized gains/losses
                  for every trader on Polymarket.
                </p>
                <span className="text-xs text-gray-400 italic">
                  Data updated hourly. Last updated:{' '}
                  {lastUpdated ? lastUpdated.toLocaleString() : 'N/A'} U.S. MT.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            {/* Filters Row */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
              <div className="flex items-center space-x-2">
                <SearchBar
                  onSearch={handleSearch}
                  onSelect={(event: string | Event) => {
                    if (typeof event === 'string') {
                      setSelectedEventTitle(event);
                    } else {
                      setSelectedEventTitle(event.event_title);
                      setSelectedEventId(event.event_id);
                      setSelectedEventSlug(event.event_slug);
                    }
                  }}
                  isLoading={isLoadingEvents}
                  traders={events.map((event) => ({
                    trader_name: event.event_title,
                    trader_id: event.event_id
                  }))}
                  isSubscribed={isSubscribed}
                  selectedTraderName={selectedEventTitle}
                />
              </div>
              {!isSubscribed && (
                <div className="flex items-center space-x-2">
                  <button
                    className="px-4 py-2 bg-green-500 hover:bg-blue-500 text-white rounded"
                    onClick={() => {
                      const price = getFirstAvailablePrice();
                      if (price) {
                        handleStripeCheckout(price);
                      } else {
                        console.error('No available price found');
                      }
                    }}
                  >
                    Subscribe to see all traders
                  </button>
                </div>
              )}

              <div className="flex items-center space-x-2">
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
                  View Event on Polymarket
                </a>
              </div>
            </div>

            {isLoadingMarkets ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-blue-500" />
              </div>
            ) : (
              <>
                {/* Summary Numbers */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
                  <SummaryCard
                    title="Total PnL"
                    icon={CalculatorIcon}
                    value={`$${totalGains.toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}`}
                    isGain={totalGains > 0}
                  />
                  <SummaryCard
                    title="Net Realized PnL"
                    icon={CalculatorIcon}
                    value={`$${totalRealizedGains.toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}`}
                    isGain={totalRealizedGains > 0}
                  />
                  <SummaryCard
                    title="Net Unrealized PnL"
                    icon={CalculatorIcon}
                    value={`$${totalUnrealizedGains.toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}`}
                    isGain={totalUnrealizedGains > 0}
                  />
                </div>

                {/* Summary Numbers */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
                  <PieChartCard
                    title="Total Wins"
                    icon={DollarSignIcon}
                    pieChartData={totalWinsPieChartData}
                    pieChartConfig={pieChartConfigGains}
                    isLoss={false}
                  />
                  <div className="block sm:hidden">
                    <PieChartCard
                      title="Total Losses"
                      icon={DollarSignIcon}
                      pieChartData={totalLossesPieChartData}
                      pieChartConfig={pieChartConfigLosses}
                      isLoss={true}
                    />
                  </div>
                  <PieChartCard
                    title="Total Realized Wins"
                    icon={DollarSignIcon}
                    pieChartData={realizedGainsPieChartData}
                    pieChartConfig={pieChartConfigGains}
                    isLoss={false}
                  />
                  <PieChartCard
                    title="Total Unrealized Wins"
                    icon={DollarSignIcon}
                    pieChartData={unrealizedGainsPieChartData}
                    pieChartConfig={pieChartConfigGains}
                    isLoss={false}
                  />
                  <div className="hidden sm:block">
                    <PieChartCard
                      title="Total Losses"
                      icon={DollarSignIcon}
                      pieChartData={totalLossesPieChartData}
                      pieChartConfig={pieChartConfigLosses}
                      isLoss={true}
                    />
                  </div>
                  <PieChartCard
                    title="Total Realized Losses"
                    icon={DollarSignIcon}
                    pieChartData={realizedLossesPieChartData}
                    pieChartConfig={pieChartConfigLosses}
                    isLoss={true}
                  />
                  <PieChartCard
                    title="Total Unrealized Losses"
                    icon={DollarSignIcon}
                    pieChartData={unrealizedLossesPieChartData}
                    pieChartConfig={pieChartConfigLosses}
                    isLoss={true}
                  />
                </div>

                {/* Data Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>All Bets</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DataTable columns={columns} data={filteredItems} />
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
