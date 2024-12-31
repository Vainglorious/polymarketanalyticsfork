'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/Card';
import { DataTable } from '@/components/ui/Dashboard/Charts/DataTable';
import { MarketColumns } from '@/components/ui/Dashboard/Pages/Markets/MarketColumns';
import { Button } from '@/components/ui/Button/Button';
import TraderFilter from '@/components/ui/Dashboard/Filters/TraderFilter';
import { BarChartCard } from '@/components/ui/Dashboard/Charts/BarChartCard';
import { Citations } from '@/components/ui/Dashboard/Common/Citations';
import { Item, TopHolder } from '@/lib/utils';

// Add API function imports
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
  return data.data;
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

// Add the hooks for chart data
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

interface MarketDetailProps {
  eventId: string;
}

export function MarketDetail({ eventId }: MarketDetailProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Item[]>([]);
  const [selectedEventTitle, setSelectedEventTitle] = useState<string>('');
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(true);
  const [selectedTrader, setSelectedTrader] = useState<string | null>(
    () => searchParams.get('trader') || null
  );
  const [showAllCharts, setShowAllCharts] = useState(false);
  const [marketsSorting, setMarketsSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);
  const [topHolders, setTopHolders] = useState<TopHolder[]>([]);
  const [selectedEventSlug, setSelectedEventSlug] = useState<string>('');
  const [eventDescription, setEventDescription] = useState<string>('');

  // Fetch event details and data
  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        const [eventDetails] = await getEvents('', eventId);
        if (eventDetails) {
          setSelectedEventTitle(eventDetails.event_title);
          setSelectedEventSlug(eventDetails.event_slug);
          setEventDescription(eventDetails.description);
        }
      } catch (error) {
        console.error('Error fetching event details:', error);
      }
    };

    fetchEventDetails();
  }, [eventId]);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingMarkets(true);
      try {
        const data = await getData(eventId, selectedTrader);
        setItems(data.data);
      } catch (error) {
        console.error('Error fetching market data:', error);
      } finally {
        setIsLoadingMarkets(false);
      }
    };

    fetchData();
  }, [eventId, selectedTrader]);

  useEffect(() => {
    const fetchTopHolders = async () => {
      try {
        const data = await getTopHolders(eventId);
        setTopHolders(data);
      } catch (error) {
        console.error('Error fetching top holders:', error);
      }
    };

    fetchTopHolders();
  }, [eventId]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const traderMatch =
        !selectedTrader || item.trader_name === selectedTrader;
      return traderMatch;
    });
  }, [items, selectedTrader]);

  const traders = useMemo(() => {
    const uniqueTraders = new Set(items.map((item) => item.trader_name));
    return Array.from(uniqueTraders);
  }, [items]);

  const handleTraderSelect = (trader: string | null) => {
    setSelectedTrader(trader);
    const newSearchParams = new URLSearchParams(searchParams);
    if (trader) {
      newSearchParams.set('trader', trader);
    } else {
      newSearchParams.delete('trader');
    }
    router.push(`/markets/${eventId}?${newSearchParams.toString()}`, {
      scroll: false
    });
  };

  // Add chart data calculations
  const {} = useBarChartData(filteredItems, 'realized_gain_usd')();
  const {} = useBarChartData(filteredItems, 'unrealized_gain_usd')();
  const { gains: totalGainsBarChartData, losses: totalLossesBarChartData } =
    useTotalGainsLossesBarChartData(filteredItems)();

  return (
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#1652F0' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6">
              <div className="flex flex-col">
                <h1 className="text-3xl font-bold text-white pb-6 sm:mb-0">
                  {selectedEventTitle}
                </h1>
                <p className="text-sm text-muted-foreground font-light my-2 text-white">
                  {eventDescription ||
                    'Detailed market data and trader performance'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* <Citations /> */}

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {/* Add Trader Filter */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <div>
                <TraderFilter
                  traders={traders}
                  selectedTrader={selectedTrader}
                  onSelect={handleTraderSelect}
                />
              </div>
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
                  View on Polymarket
                </a>
              </div>
            </div>

            {isLoadingMarkets ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-blue-500" />
              </div>
            ) : (
              <>
                {/* Add Winners & Losers Charts */}
                <h2 className="text-2xl font-bold mb-4 text-black">
                  Winners & Losers
                </h2>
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
                              <BarChartCard
                                title={position.question}
                                subtitle={`Total Shares: ${Math.round(
                                  position.total_shares
                                ).toLocaleString()} | Unique Traders: ${position.unique_traders.toLocaleString()}`}
                                data={position.holders.map((holder) => ({
                                  trader: holder.trader,
                                  trader_id: holder.trader_id,
                                  value: holder.percentage
                                }))}
                                isLoss={false}
                                isMarketDashboard={true}
                                isPercentage={true}
                                barColor="#1652F0"
                              />
                            </div>
                          ))
                          .slice(0, showAllCharts ? undefined : 2)}
                      </div>
                      {topHolders.length > 2 && (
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
                    </>
                  ) : (
                    <div className="flex justify-center items-center h-64">
                      <Loader2 className="h-32 w-32 animate-spin text-blue-500" />
                    </div>
                  )}
                </div>

                {/* Trader Positions Table */}
                <Card className="mt-6">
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

export default MarketDetail;
