'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Button } from '@/components/ui/Button/Button';
import TraderFilter from '@/components/ui/Filters/TraderFilter';
import QuestionFilter from '@/components/ui/Filters/QuestionFilter';
import { BarChartCard } from '@/components/ui/Charts/BarChartCard';
import { Item, TopHolder, MarketDetailProps } from '@/lib/utils';
import { DetailColumns } from './DetailColumns';
import { TokenPriceLineChart } from '@/components/ui/Charts/TokenPriceLineChart';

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
      trader: selectedTrader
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
  const res = await fetch('/api/markets-holders', {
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

const getMarketPrices = async (eventId: string) => {
  const res = await fetch('/api/markets-prices', {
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
          acc[item.trader_name] = { value: 0, trader_id: item.trader_id };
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
          acc[item.trader_name] = { value: 0, trader_id: item.trader_id };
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

export function Detail({ eventId }: MarketDetailProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedEventTitle, setSelectedEventTitle] = useState<string>('');
  const [selectedEventSlug, setSelectedEventSlug] = useState<string>('');
  const [eventDescription, setEventDescription] = useState<string>('');
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [eventVolume, setEventVolume] = useState<number>(0);
  const [eventEndDate, setEventEndDate] = useState<string>('');
  const [eventIcon, setEventIcon] = useState<string>('');
  const [eventTags, setEventTags] = useState<string[]>([]);
  const [eventCreator, setEventCreator] = useState<string>('');
  const [eventClosed, setEventClosed] = useState<boolean>(false);
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(true);
  const [selectedTrader, setSelectedTrader] = useState<string | null>(null);
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [showAllCharts, setShowAllCharts] = useState(false);
  const [marketsSorting, setMarketsSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);
  const [topHolders, setTopHolders] = useState<TopHolder[]>([]);
  const [priceData, setPriceData] = useState([]);
  const [isLoadingPrices, setIsLoadingPrices] = useState(true);

  // Fetch event details and data
  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        const [eventDetails] = await getEvents('', eventId);
        console.log('Event Details:', eventDetails); // Debug log
        if (eventDetails) {
          setSelectedEventTitle(eventDetails.event_title);
          setSelectedEventSlug(eventDetails.event_slug);
          setEventDescription(eventDetails.description || '');
          setEventVolume(eventDetails.volume || 0);
          setEventEndDate(eventDetails.enddate || '');
          setEventIcon(eventDetails.icon || '');

          // Handle tags - split by semicolon and trim whitespace, filter out empty tags
          let parsedTags: string[] = [];
          if (eventDetails.tags) {
            if (typeof eventDetails.tags === 'string') {
              parsedTags = eventDetails.tags
                .split(';')
                .map((tag: string) => tag.trim())
                .filter((tag: string) => tag.length > 0);
            } else if (Array.isArray(eventDetails.tags)) {
              parsedTags = eventDetails.tags;
            }
          }
          setEventTags(parsedTags);

          setEventCreator(eventDetails.creator_name || '');
          setEventClosed(eventDetails.closed);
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

  useEffect(() => {
    const fetchPriceData = async () => {
      setIsLoadingPrices(true);
      try {
        const data = await getMarketPrices(eventId);
        setPriceData(data);
      } catch (error) {
        console.error('Error fetching price data:', error);
      } finally {
        setIsLoadingPrices(false);
      }
    };

    fetchPriceData();
  }, [eventId]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (!selectedTrader && selectedQuestions.length === 0) return true;
      const traderMatch =
        !selectedTrader || item.trader_name === selectedTrader;
      const questionMatch =
        selectedQuestions.length === 0 ||
        selectedQuestions.includes(item.question);
      return traderMatch && questionMatch;
    });
  }, [items, selectedTrader, selectedQuestions]);

  const traders = useMemo(() => {
    const uniqueTraders = new Set(items.map((item) => item.trader_name));
    return Array.from(uniqueTraders);
  }, [items]);

  const questions = useMemo(() => {
    const uniqueQuestions = new Set(items.map((item) => item.question));
    return Array.from(uniqueQuestions);
  }, [items]);

  const handleTraderSelect = (trader: string | null) => {
    setSelectedTrader(trader);
  };

  const handleQuestionSelect = (questions: string[]) => {
    setSelectedQuestions(questions);
  };

  // Add chart data calculations
  const { gains: totalGainsBarChartData, losses: totalLossesBarChartData } =
    useTotalGainsLossesBarChartData(filteredItems)();

  return (
    <main>
      <div className="flex-grow bg-[#1652f0]">
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 pb-4 sm:px-0">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  {eventIcon && (
                    <img
                      src={eventIcon}
                      alt="Event Icon"
                      className="h-12 w-12 rounded-full border-2 border-white"
                    />
                  )}
                  <div className="flex-1">
                    <h1 className="text-4xl font-display text-white">
                      {selectedEventTitle}
                    </h1>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`${eventClosed ? 'bg-red-500/90' : 'bg-green-500/90'} text-white text-xs px-2 py-0.5 rounded-full`}
                      >
                        {eventClosed ? 'Closed' : 'Active'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 items-center mb-3">
                  {/* Metadata pills */}
                  <div className="bg-white/10 px-3 py-1 rounded-full">
                    <span className="text-white/90 text-sm">
                      <b>Volume:</b> $
                      {Math.round(Number(eventVolume)).toLocaleString()}
                    </span>
                  </div>
                  {eventEndDate && (
                    <div className="bg-white/10 px-3 py-1 rounded-full">
                      <span className="text-white/90 text-sm">
                        <b>Ends:</b>{' '}
                        {new Date(eventEndDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {eventCreator && eventCreator !== 'None' && (
                    <div className="bg-white/10 px-3 py-1 rounded-full">
                      <span className="text-white/90 text-sm">
                        <b>Created by:</b>{' '}
                        <a
                          href={`/creators/${encodeURIComponent(eventCreator)}`}
                          className="hover:text-white transition-colors"
                        >
                          {eventCreator}
                        </a>
                      </span>
                    </div>
                  )}
                </div>

                {/* Tags section in new row */}
                {Array.isArray(eventTags) && eventTags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {eventTags
                      .slice(0, showAllTags ? undefined : 5)
                      .map((tag, index) => (
                        <a
                          key={index}
                          href={`/tags/${encodeURIComponent(tag)}`}
                          className="bg-[#1652f0]/30 border border-white/20 px-3 py-1 rounded-full text-white/90 text-xs hover:bg-[#1652f0]/40 transition-colors"
                        >
                          {tag}
                        </a>
                      ))}
                    {eventTags.length > 5 && (
                      <button
                        onClick={() => setShowAllTags(!showAllTags)}
                        className="bg-[#1652f0]/30 border border-white/20 px-3 py-1 rounded-full text-white/90 text-xs hover:bg-[#1652f0]/40"
                      >
                        {showAllTags
                          ? '- Show Less'
                          : `+ ${eventTags.length - 5} More`}
                      </button>
                    )}
                  </div>
                )}

                {eventDescription && (
                  <div className="text-white/80 text-base my-2 max-w-full text-xs">
                    <p>
                      {showFullDescription
                        ? eventDescription
                        : `${eventDescription.slice(0, 200)}${
                            eventDescription.length > 200 ? '...' : ''
                          }`}
                    </p>
                    {eventDescription.length > 200 && (
                      <button
                        onClick={() =>
                          setShowFullDescription(!showFullDescription)
                        }
                        className="text-white/90 text-sm mt-1 hover:text-white"
                      >
                        {showFullDescription ? 'Show less' : 'Show more'}
                      </button>
                    )}
                  </div>
                )}
                <div className="flex">
                  <a
                    href={`https://polymarket.com/event/${selectedEventSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 border border-white/20 px-2 py-1 rounded-lg hover:bg-white/20 transition-colors"
                  >
                    <img
                      src="/polymarket.svg"
                      alt="Polymarket"
                      className="h-5 w-5 drop-shadow-xl"
                    />
                    <span className="text-white text-xs">
                      View on Polymarket
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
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
              <div>
                <QuestionFilter
                  questions={questions}
                  selectedQuestions={selectedQuestions}
                  onSelect={handleQuestionSelect}
                />
              </div>
            </div>

            {/* Add Price Chart Section */}
            <h2 className="text-2xl font-bold mb-4 text-gray-900">
              Market Prices
            </h2>
            {isLoadingPrices ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
              </div>
            ) : (
              <div className="mb-6">
                <TokenPriceLineChart
                  title="Token Prices Over Time"
                  subtitle="Historical prices for each outcome"
                  data={priceData.filter(
                    (point: any) =>
                      selectedQuestions.length === 0 ||
                      selectedQuestions.includes(point.question)
                  )}
                  selectedEventTitle={selectedEventTitle}
                />
              </div>
            )}

            {isLoadingMarkets ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
              </div>
            ) : (
              <>
                {/* Add Winners & Losers Charts */}
                <h2 className="text-2xl font-bold mb-4 text-gray-900">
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
                  <h2 className="text-2xl font-bold mb-4 text-gray-900">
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
                                barColor="#1652f0"
                              />
                            </div>
                          ))
                          .slice(0, showAllCharts ? undefined : 2)}
                      </div>
                      {topHolders.length > 2 && (
                        <div className="mt-4 text-center">
                          <Button
                            onClick={() => setShowAllCharts(!showAllCharts)}
                            className="bg-[#1652f0] text-white hover:bg-[#1652f0]/90 mb-6"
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
                      <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
                    </div>
                  )}
                </div>

                {/* Trader Positions Table */}
                <div className="mt-6">
                  <h2 className="text-2xl font-bold mb-4 text-gray-900">
                    Positions
                  </h2>
                  <p className="text-gray-600 mb-4">
                    Shows top 10,000 positions by absolute PnL value.
                  </p>
                  <DataTable
                    columns={DetailColumns}
                    data={filteredItems}
                    sorting={marketsSorting}
                    onSortingChange={setMarketsSorting}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default Detail;
