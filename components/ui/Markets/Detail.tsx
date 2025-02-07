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

const getCurrentPrices = async (eventId: string) => {
  const res = await fetch('/api/prices', {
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
  const [currentPrices, setCurrentPrices] = useState<any[]>([]);
  const [isLoadingCurrentPrices, setIsLoadingCurrentPrices] = useState(true);
  const [showAllMarkets, setShowAllMarkets] = useState(false);
  const [marketSort, setMarketSort] = useState<'asc' | 'desc' | null>('asc');
  const [priceSort, setPriceSort] = useState<'asc' | 'desc' | null>(null);
  const [changeSort, setChangeSort] = useState<'asc' | 'desc' | null>(null);

  // Fetch event details and data
  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        const [eventDetails] = await getEvents('', eventId);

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

  useEffect(() => {
    const fetchCurrentPrices = async () => {
      setIsLoadingCurrentPrices(true);
      try {
        const data = await getCurrentPrices(eventId);
        setCurrentPrices(data);
      } catch (error) {
        console.error('Error fetching current prices:', error);
      } finally {
        setIsLoadingCurrentPrices(false);
      }
    };

    fetchCurrentPrices();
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
            {/* Add Price Cards Section */}
            {isLoadingCurrentPrices ? (
              <div className="flex justify-center items-center h-16">
                <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
              </div>
            ) : currentPrices.length > 0 ? (
              <>
                <h2 className="text-2xl font-bold mb-4 text-gray-900">
                  Current Prices
                </h2>
                <div className="mb-6">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[300px]"
                          >
                            <div className="flex items-center gap-2">
                              <span>Market</span>
                              <button
                                onClick={() => {
                                  setMarketSort((current) => {
                                    if (current === 'asc') return 'desc';
                                    if (current === 'desc') return null;
                                    return 'asc';
                                  });
                                  setPriceSort(null);
                                  setChangeSort(null);
                                }}
                                className="rounded hover:bg-gray-200 p-1"
                              >
                                {marketSort === 'asc' && '↑'}
                                {marketSort === 'desc' && '↓'}
                                {marketSort === null && '↕'}
                              </button>
                            </div>
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-l border-gray-200"
                          >
                            Outcome
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            <div className="flex items-center gap-2">
                              <span>Price</span>
                              <button
                                onClick={() => {
                                  setPriceSort((current) => {
                                    if (current === 'asc') return 'desc';
                                    if (current === 'desc') return null;
                                    return 'asc';
                                  });
                                  setMarketSort(null);
                                  setChangeSort(null);
                                }}
                                className="rounded hover:bg-gray-200 p-1"
                              >
                                {priceSort === 'asc' && '↑'}
                                {priceSort === 'desc' && '↓'}
                                {priceSort === null && '↕'}
                              </button>
                            </div>
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            <div className="flex items-center gap-2">
                              <span>24h Change</span>
                              <button
                                onClick={() => {
                                  setChangeSort((current) => {
                                    if (current === 'asc') return 'desc';
                                    if (current === 'desc') return null;
                                    return 'asc';
                                  });
                                  setMarketSort(null);
                                  setPriceSort(null);
                                }}
                                className="rounded hover:bg-gray-200 p-1"
                              >
                                {changeSort === 'asc' && '↑'}
                                {changeSort === 'desc' && '↓'}
                                {changeSort === null && '↕'}
                              </button>
                            </div>
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-l border-gray-200"
                          >
                            Outcome
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            <div className="flex items-center gap-2">
                              <span>Price</span>
                              <button
                                onClick={() => {
                                  setPriceSort((current) => {
                                    if (current === 'asc') return 'desc';
                                    if (current === 'desc') return null;
                                    return 'asc';
                                  });
                                  setMarketSort(null);
                                  setChangeSort(null);
                                }}
                                className="rounded hover:bg-gray-200 p-1"
                              >
                                {priceSort === 'asc' && '↑'}
                                {priceSort === 'desc' && '↓'}
                                {priceSort === null && '↕'}
                              </button>
                            </div>
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            <div className="flex items-center gap-2">
                              <span>24h Change</span>
                              <button
                                onClick={() => {
                                  setChangeSort((current) => {
                                    if (current === 'asc') return 'desc';
                                    if (current === 'desc') return null;
                                    return 'asc';
                                  });
                                  setMarketSort(null);
                                  setPriceSort(null);
                                }}
                                className="rounded hover:bg-gray-200 p-1"
                              >
                                {changeSort === 'asc' && '↑'}
                                {changeSort === 'desc' && '↓'}
                                {changeSort === null && '↕'}
                              </button>
                            </div>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {Object.entries(
                          currentPrices.reduce(
                            (acc: { [key: string]: any[] }, price) => {
                              if (!acc[price.sub_market]) {
                                acc[price.sub_market] = [];
                              }
                              acc[price.sub_market].push(price);
                              return acc;
                            },
                            {}
                          )
                        )
                          .slice(0, showAllMarkets ? undefined : 5)
                          .sort((a, b) => {
                            // Sort by market name
                            if (marketSort === 'asc') {
                              return a[0].localeCompare(b[0]);
                            }
                            if (marketSort === 'desc') {
                              return b[0].localeCompare(a[0]);
                            }
                            // Sort by price
                            if (priceSort) {
                              const aPrices = [...a[1]].sort((p1, p2) => {
                                const p1Lower = p1.outcome.toLowerCase();
                                const p2Lower = p2.outcome.toLowerCase();
                                const yesPatterns = ['yes', 'true', '1'];
                                const p1IsYes = yesPatterns.some((pattern) =>
                                  p1Lower.includes(pattern)
                                );
                                const p2IsYes = yesPatterns.some((pattern) =>
                                  p2Lower.includes(pattern)
                                );
                                return p1IsYes ? -1 : 1;
                              });
                              const bPrices = [...b[1]].sort((p1, p2) => {
                                const p1Lower = p1.outcome.toLowerCase();
                                const p2Lower = p2.outcome.toLowerCase();
                                const yesPatterns = ['yes', 'true', '1'];
                                const p1IsYes = yesPatterns.some((pattern) =>
                                  p1Lower.includes(pattern)
                                );
                                const p2IsYes = yesPatterns.some((pattern) =>
                                  p2Lower.includes(pattern)
                                );
                                return p1IsYes ? -1 : 1;
                              });

                              const priceA = aPrices[0]?.latest_price || 0;
                              const priceB = bPrices[0]?.latest_price || 0;

                              return priceSort === 'asc'
                                ? priceA - priceB
                                : priceB - priceA;
                            }
                            // Sort by change
                            if (changeSort) {
                              const aPrices = [...a[1]].sort((p1, p2) => {
                                const p1Lower = p1.outcome.toLowerCase();
                                const p2Lower = p2.outcome.toLowerCase();
                                const yesPatterns = ['yes', 'true', '1'];
                                const p1IsYes = yesPatterns.some((pattern) =>
                                  p1Lower.includes(pattern)
                                );
                                const p2IsYes = yesPatterns.some((pattern) =>
                                  p2Lower.includes(pattern)
                                );
                                return p1IsYes ? -1 : 1;
                              });
                              const bPrices = [...b[1]].sort((p1, p2) => {
                                const p1Lower = p1.outcome.toLowerCase();
                                const p2Lower = p2.outcome.toLowerCase();
                                const yesPatterns = ['yes', 'true', '1'];
                                const p1IsYes = yesPatterns.some((pattern) =>
                                  p1Lower.includes(pattern)
                                );
                                const p2IsYes = yesPatterns.some((pattern) =>
                                  p2Lower.includes(pattern)
                                );
                                return p1IsYes ? -1 : 1;
                              });

                              const changeA = aPrices[0]?.pct_change_24h || 0;
                              const changeB = bPrices[0]?.pct_change_24h || 0;

                              return changeSort === 'asc'
                                ? changeA - changeB
                                : changeB - changeA;
                            }
                            return 0;
                          })
                          .map(([subMarket, prices]) => {
                            // Sort outcomes so similar outcomes appear on the same side
                            const sortedPrices = [...prices].sort((a, b) => {
                              const aLower = a.outcome.toLowerCase();
                              const bLower = b.outcome.toLowerCase();
                              // Common binary outcomes to check
                              const yesPatterns = ['yes', 'true', '1'];
                              const noPatterns = ['no', 'false', '0'];

                              // Check if outcome matches yes/no patterns
                              const aIsYes = yesPatterns.some((pattern) =>
                                aLower.includes(pattern)
                              );
                              const aIsNo = noPatterns.some((pattern) =>
                                aLower.includes(pattern)
                              );
                              const bIsYes = yesPatterns.some((pattern) =>
                                bLower.includes(pattern)
                              );
                              const bIsNo = noPatterns.some((pattern) =>
                                bLower.includes(pattern)
                              );

                              // If both match patterns, sort yes first
                              if ((aIsYes || aIsNo) && (bIsYes || bIsNo)) {
                                return aIsYes ? -1 : 1;
                              }

                              // If only one matches, put it first
                              if (aIsYes || aIsNo) return -1;
                              if (bIsYes || bIsNo) return 1;

                              // Default to alphabetical sorting
                              return aLower.localeCompare(bLower);
                            });

                            return (
                              <tr key={subMarket} className="hover:bg-gray-50">
                                <td className="px-4 py-4 text-sm text-gray-900">
                                  <div className="flex items-center gap-2">
                                    {sortedPrices[0]?.icon && (
                                      <img
                                        src={sortedPrices[0].icon}
                                        alt={subMarket}
                                        className="h-4 w-4 rounded-full"
                                      />
                                    )}
                                    <span className="font-medium">
                                      {subMarket}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 py-4 text-sm text-gray-600 border-l border-gray-200">
                                  {sortedPrices[0]?.outcome}
                                </td>
                                <td className="px-4 py-4 text-sm relative overflow-hidden">
                                  <div
                                    className="absolute inset-0 transition-colors"
                                    style={{
                                      backgroundColor: `#1652f0`,
                                      opacity:
                                        (sortedPrices[0]?.latest_price || 0) *
                                        0.15
                                    }}
                                  />
                                  <span className="relative font-semibold text-gray-900">
                                    ${sortedPrices[0]?.latest_price.toFixed(3)}
                                  </span>
                                </td>
                                <td className="px-4 py-4 text-sm">
                                  <div
                                    className={`text-xs font-medium px-2 py-0.5 rounded-full w-fit ${
                                      sortedPrices[0]?.pct_change_24h >= 0
                                        ? 'text-green-700 bg-green-50'
                                        : 'text-red-700 bg-red-50'
                                    }`}
                                  >
                                    {sortedPrices[0]?.pct_change_24h >= 0
                                      ? '↑'
                                      : '↓'}{' '}
                                    {Math.abs(
                                      sortedPrices[0]?.pct_change_24h
                                    ).toFixed(1)}
                                    %
                                  </div>
                                </td>
                                <td className="px-4 py-4 text-sm text-gray-600 border-l border-gray-200">
                                  {sortedPrices[1]?.outcome}
                                </td>
                                <td className="px-4 py-4 text-sm relative overflow-hidden">
                                  <div
                                    className="absolute inset-0 transition-colors"
                                    style={{
                                      backgroundColor: `#1652f0`,
                                      opacity:
                                        (sortedPrices[1]?.latest_price || 0) *
                                        0.15
                                    }}
                                  />
                                  <span className="relative font-semibold text-gray-900">
                                    ${sortedPrices[1]?.latest_price.toFixed(3)}
                                  </span>
                                </td>
                                <td className="px-4 py-4 text-sm">
                                  <div
                                    className={`text-xs font-medium px-2 py-0.5 rounded-full w-fit ${
                                      sortedPrices[1]?.pct_change_24h >= 0
                                        ? 'text-green-700 bg-green-50'
                                        : 'text-red-700 bg-red-50'
                                    }`}
                                  >
                                    {sortedPrices[1]?.pct_change_24h >= 0
                                      ? '↑'
                                      : '↓'}{' '}
                                    {Math.abs(
                                      sortedPrices[1]?.pct_change_24h
                                    ).toFixed(1)}
                                    %
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                  {Object.keys(
                    currentPrices.reduce(
                      (acc: { [key: string]: any[] }, price) => {
                        if (!acc[price.sub_market]) {
                          acc[price.sub_market] = [];
                        }
                        acc[price.sub_market].push(price);
                        return acc;
                      },
                      {}
                    )
                  ).length > 5 && (
                    <div className="mt-4 flex justify-center">
                      <Button
                        onClick={() => setShowAllMarkets(!showAllMarkets)}
                        className="bg-[#1652f0] text-white hover:bg-[#1652f0]/90 text-xs px-3 py-1.5 rounded-full"
                      >
                        {showAllMarkets
                          ? '- Show Less Markets'
                          : '+ Show More Markets'}
                      </Button>
                    </div>
                  )}
                </div>
              </>
            ) : null}

            <h2 className="text-2xl font-bold mb-4 text-gray-900">
              Price History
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
                          .filter(
                            (position) =>
                              selectedQuestions.length === 0 ||
                              selectedQuestions.includes(position.question)
                          )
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
                      {topHolders.filter(
                        (position) =>
                          selectedQuestions.length === 0 ||
                          selectedQuestions.includes(position.question)
                      ).length > 2 && (
                        <div className="mt-4 text-center">
                          <Button
                            onClick={() => setShowAllCharts(!showAllCharts)}
                            className="bg-[#1652f0] text-white hover:bg-[#1652f0]/90 text-xs px-3 py-1.5 rounded-full mb-6"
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
                  {/* Add Trader and Question Filters */}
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
                  <DataTable
                    columns={DetailColumns}
                    data={filteredItems}
                    sorting={marketsSorting}
                    onSortingChange={setMarketsSorting}
                  />
                  <p className="text-xs italic text-gray-500 mt-2">
                    Note: Shows top 10,000 positions by absolute PnL value.
                  </p>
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
