'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Loader2, StarIcon } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Button } from '@/components/ui/Button/Button';
import TraderFilter from '@/components/ui/Filters/TraderFilter';
import QuestionFilter from '@/components/ui/Filters/QuestionFilter';
import { BarChartCard } from '@/components/ui/Charts/BarChartCard';
import { Item, TopHolder, MarketDetailProps } from '@/lib/utils';
import { DetailColumns } from './DetailColumns';
import { TokenPriceLineChart } from '@/components/ui/Charts/TokenPriceLineChart';
import { useMarketData } from '@/context/MarketDataContext';
import { MarketStats } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { usePrivy } from '@privy-io/react-auth';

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
  // Group event-related states
  const [eventStates, setEventStates] = useState({
    title: '',
    slug: '',
    description: '',
    volume: 0,
    endDate: '',
    icon: '',
    tags: [] as string[],
    creator: '',
    closed: false,
    showFullDescription: false,
    showAllTags: false
  });

  // Group data-related states
  const [dataStates, setDataStates] = useState({
    items: [] as Item[],
    topHolders: [] as TopHolder[],
    priceData: [],
    currentPrices: [] as any[]
  });

  // Group UI control states
  const [uiStates, setUiStates] = useState({
    selectedTrader: null as string | null,
    selectedQuestions: [] as string[],
    showAllCharts: false,
    showAllMarkets: false
  });

  // Table sorting state
  const [marketsSorting, setMarketsSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);

  // Prices table sorting state
  const [pricesTableSort, setPricesTableSort] = useState<{
    type: 'market' | 'price1' | 'change1' | 'price2' | 'change2' | null;
    direction: 'asc' | 'desc' | null;
  }>({
    type: 'price1',
    direction: 'desc'
  });

  const [loadingStates, setLoadingStates] = useState({
    markets: true,
    prices: true,
    currentPrices: true,
    topHolders: true
  });

  const { marketData, updateFavorite, isUpdatingFavorite } = useMarketData();

  // Find if this market is favorited
  const isFavorite = React.useMemo(() => {
    return marketData.some((market: MarketStats) => market.event_id === eventId && market.isFavorite);
  }, [marketData, eventId]);

  const { authenticated, login } = usePrivy();
  const [showDialog, setShowDialog] = React.useState(false);

  // Update useEffect to use grouped states
  useEffect(() => {
    const fetchAllData = async () => {
      if (!eventId) return;

      try {
        setLoadingStates({
          markets: true,
          prices: true,
          currentPrices: true,
          topHolders: true
        });

        const [
          eventDetailsResponse,
          positionsResponse,
          topHoldersResponse,
          pricesResponse,
          currentPricesResponse
        ] = await Promise.all([
          fetch('/api/markets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: '', eventId })
          }),
          fetch('/api/markets-positions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              event_id: eventId,
              trader: uiStates.selectedTrader
            })
          }),
          fetch('/api/markets-holders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event_id: eventId })
          }),
          fetch('/api/markets-prices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event_id: eventId })
          }),
          fetch('/api/prices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event_id: eventId })
          })
        ]);

        const [
          eventDetailsData,
          positionsData,
          topHoldersData,
          pricesData,
          currentPricesData
        ] = await Promise.all([
          eventDetailsResponse.json(),
          positionsResponse.json(),
          topHoldersResponse.json(),
          pricesResponse.json(),
          currentPricesResponse.json()
        ]);

        const [eventDetails] = eventDetailsData.data;

        if (eventDetails) {
          // Update event states in a single call
          setEventStates({
            title: eventDetails.event_title || '',
            slug: eventDetails.event_slug || '',
            description: eventDetails.description || '',
            volume: eventDetails.volume || 0,
            endDate: eventDetails.enddate || '',
            icon: eventDetails.icon || '',
            tags:
              typeof eventDetails.tags === 'string'
                ? eventDetails.tags
                    .split(';')
                    .map((tag: string) => tag.trim())
                    .filter((tag: string) => tag.length > 0)
                : Array.isArray(eventDetails.tags)
                  ? eventDetails.tags
                  : [],
            creator: eventDetails.creator_name || '',
            closed: eventDetails.closed || false,
            showFullDescription: false,
            showAllTags: false
          });
        }

        // Update data states in a single call
        setDataStates({
          items: positionsData.data || [],
          topHolders: topHoldersData.data || [],
          priceData: pricesData.data || [],
          currentPrices: currentPricesData.data || []
        });
      } catch (error) {
        console.error('Error fetching market data:', error);
      } finally {
        setLoadingStates({
          markets: false,
          prices: false,
          currentPrices: false,
          topHolders: false
        });
      }
    };

    fetchAllData();
  }, [eventId, uiStates.selectedTrader]);

  const handleTraderSelect = (trader: string | null) => {
    setUiStates((prev) => ({
      ...prev,
      selectedTrader: trader
    }));
  };

  const handleQuestionSelect = (questions: string[]) => {
    setUiStates((prev) => ({
      ...prev,
      selectedQuestions: questions
    }));
  };

  const toggleShowFullDescription = () => {
    setEventStates((prev) => ({
      ...prev,
      showFullDescription: !prev.showFullDescription
    }));
  };

  const toggleShowAllTags = () => {
    setEventStates((prev) => ({
      ...prev,
      showAllTags: !prev.showAllTags
    }));
  };

  const toggleShowAllMarkets = () => {
    setUiStates((prev) => ({
      ...prev,
      showAllMarkets: !prev.showAllMarkets
    }));
  };

  const toggleShowAllCharts = () => {
    setUiStates((prev) => ({
      ...prev,
      showAllCharts: !prev.showAllCharts
    }));
  };

  const filteredItems = useMemo(() => {
    return dataStates.items.filter((item) => {
      if (!uiStates.selectedTrader && uiStates.selectedQuestions.length === 0)
        return true;
      const traderMatch =
        !uiStates.selectedTrader ||
        item.trader_name === uiStates.selectedTrader;
      const questionMatch =
        uiStates.selectedQuestions.length === 0 ||
        uiStates.selectedQuestions.includes(item.question);
      return traderMatch && questionMatch;
    });
  }, [dataStates.items, uiStates.selectedTrader, uiStates.selectedQuestions]);

  const traders = useMemo(() => {
    const uniqueTraders = new Set(
      dataStates.items.map((item) => item.trader_name)
    );
    return Array.from(uniqueTraders);
  }, [dataStates.items]);

  const questions = useMemo(() => {
    const uniqueQuestions = new Set(
      dataStates.items.map((item) => item.question)
    );
    return Array.from(uniqueQuestions);
  }, [dataStates.items]);

  // Add chart data calculations
  const { gains: totalGainsBarChartData, losses: totalLossesBarChartData } =
    useTotalGainsLossesBarChartData(filteredItems)();

  const handleFavoriteClick = async () => {
    if (!authenticated) {
      setShowDialog(true);
      return;
    }

    try {
      await updateFavorite({
        marketId: eventId,
        isFavorite: !isFavorite
      });
    } catch (error) {
      console.error('Error updating favorite:', error);
    }
  };

  return (
    <main>
      <div className="flex-grow bg-[#1652f0]">
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 pb-4 sm:px-0">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  {eventStates.icon && (
                    <img
                      src={eventStates.icon}
                      alt="Event Icon"
                      className="h-12 w-12 rounded-full border-2 border-white"
                    />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-4">
                      <h2 className="text-4xl font-display text-white">
                        {eventStates.title || 'Market Details'}
                      </h2>
                      <button 
                        onClick={handleFavoriteClick}
                        disabled={isUpdatingFavorite}
                        className="p-1 hover:bg-white/10 rounded-full"
                      >
                        {isUpdatingFavorite ? (
                          <Loader2 className="h-6 w-6 animate-spin text-white" />
                        ) : isFavorite ? (
                          <StarIcon className="h-6 w-6 text-yellow-500 drop-shadow-[0_0_4px_rgba(234,179,8,0.5)]" />
                        ) : (
                          <StarIcon className="h-6 w-6 text-white" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`${eventStates.closed ? 'bg-red-500/90' : 'bg-green-500/90'} text-white text-xs px-2 py-0.5 rounded-full`}
                      >
                        {eventStates.closed ? 'Closed' : 'Active'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 items-center mb-3">
                  {/* Metadata pills */}
                  <div className="bg-white/10 px-3 py-1 rounded-full">
                    <span className="text-white/90 text-sm">
                      <b>Volume:</b> $
                      {Math.round(Number(eventStates.volume)).toLocaleString()}
                    </span>
                  </div>
                  {eventStates.endDate && (
                    <div className="bg-white/10 px-3 py-1 rounded-full">
                      <span className="text-white/90 text-sm">
                        <b>Ends:</b>{' '}
                        {new Date(eventStates.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {eventStates.creator && eventStates.creator !== 'None' && (
                    <div className="bg-white/10 px-3 py-1 rounded-full">
                      <span className="text-white/90 text-sm">
                        <b>Created by:</b>{' '}
                        <a
                          href={`/creators/${encodeURIComponent(eventStates.creator)}`}
                          className="hover:text-white transition-colors"
                        >
                          {eventStates.creator}
                        </a>
                      </span>
                    </div>
                  )}
                </div>

                {/* Tags section in new row */}
                {Array.isArray(eventStates.tags) &&
                  eventStates.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {eventStates.tags
                        .slice(0, eventStates.showAllTags ? undefined : 5)
                        .map((tag, index) => (
                          <a
                            key={index}
                            href={`/tags/${encodeURIComponent(tag)}`}
                            className="bg-[#1652f0]/30 border border-white/20 px-3 py-1 rounded-full text-white/90 text-xs hover:bg-[#1652f0]/40 transition-colors"
                          >
                            {tag}
                          </a>
                        ))}
                      {eventStates.tags.length > 5 && (
                        <button
                          onClick={toggleShowAllTags}
                          className="bg-[#1652f0]/30 border border-white/20 px-3 py-1 rounded-full text-white/90 text-xs hover:bg-[#1652f0]/40"
                        >
                          {eventStates.showAllTags
                            ? '- Show Less'
                            : `+ ${eventStates.tags.length - 5} More`}
                        </button>
                      )}
                    </div>
                  )}

                {eventStates.description && (
                  <div className="text-white/80 text-base my-4 max-w-full">
                    <p className="whitespace-pre-wrap text-sm">
                      {eventStates.showFullDescription
                        ? eventStates.description
                        : `${eventStates.description.slice(0, 100)}${
                            eventStates.description.length > 100 ? '...' : ''
                          }`}
                    </p>
                    {eventStates.description.length > 100 && (
                      <button
                        onClick={toggleShowFullDescription}
                        className="text-white/90 text-sm mt-1 hover:text-white"
                      >
                        {eventStates.showFullDescription
                          ? 'Show less'
                          : 'Show more'}
                      </button>
                    )}
                  </div>
                )}
                <div className="flex">
                  <a
                    href={`https://polymarket.com/event/${eventStates.slug}`}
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
            {!loadingStates.currentPrices &&
              dataStates.currentPrices.length > 0 && (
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
                                    setPricesTableSort((current) => ({
                                      type: 'market',
                                      direction:
                                        current.type !== 'market'
                                          ? 'asc'
                                          : current.direction === 'asc'
                                            ? 'desc'
                                            : null
                                    }));
                                  }}
                                  className="rounded hover:bg-gray-200 p-1"
                                >
                                  {pricesTableSort.type === 'market' && (
                                    <>
                                      {pricesTableSort.direction === 'asc' &&
                                        '↑'}
                                      {pricesTableSort.direction === 'desc' &&
                                        '↓'}
                                    </>
                                  )}
                                  {pricesTableSort.type !== 'market' && '↕'}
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
                                    setPricesTableSort((current) => ({
                                      type: 'price1',
                                      direction:
                                        current.type !== 'price1'
                                          ? 'asc'
                                          : current.direction === 'asc'
                                            ? 'desc'
                                            : null
                                    }));
                                  }}
                                  className="rounded hover:bg-gray-200 p-1"
                                >
                                  {pricesTableSort.type === 'price1' && (
                                    <>
                                      {pricesTableSort.direction === 'asc' &&
                                        '↑'}
                                      {pricesTableSort.direction === 'desc' &&
                                        '↓'}
                                    </>
                                  )}
                                  {pricesTableSort.type !== 'price1' && '↕'}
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
                                    setPricesTableSort((current) => ({
                                      type: 'change1',
                                      direction:
                                        current.type !== 'change1'
                                          ? 'asc'
                                          : current.direction === 'asc'
                                            ? 'desc'
                                            : null
                                    }));
                                  }}
                                  className="rounded hover:bg-gray-200 p-1"
                                >
                                  {pricesTableSort.type === 'change1' && (
                                    <>
                                      {pricesTableSort.direction === 'asc' &&
                                        '↑'}
                                      {pricesTableSort.direction === 'desc' &&
                                        '↓'}
                                    </>
                                  )}
                                  {pricesTableSort.type !== 'change1' && '↕'}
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
                                    setPricesTableSort((current) => ({
                                      type: 'price2',
                                      direction:
                                        current.type !== 'price2'
                                          ? 'asc'
                                          : current.direction === 'asc'
                                            ? 'desc'
                                            : null
                                    }));
                                  }}
                                  className="rounded hover:bg-gray-200 p-1"
                                >
                                  {pricesTableSort.type === 'price2' && (
                                    <>
                                      {pricesTableSort.direction === 'asc' &&
                                        '↑'}
                                      {pricesTableSort.direction === 'desc' &&
                                        '↓'}
                                    </>
                                  )}
                                  {pricesTableSort.type !== 'price2' && '↕'}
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
                                    setPricesTableSort((current) => ({
                                      type: 'change2',
                                      direction:
                                        current.type !== 'change2'
                                          ? 'asc'
                                          : current.direction === 'asc'
                                            ? 'desc'
                                            : null
                                    }));
                                  }}
                                  className="rounded hover:bg-gray-200 p-1"
                                >
                                  {pricesTableSort.type === 'change2' && (
                                    <>
                                      {pricesTableSort.direction === 'asc' &&
                                        '↑'}
                                      {pricesTableSort.direction === 'desc' &&
                                        '↓'}
                                    </>
                                  )}
                                  {pricesTableSort.type !== 'change2' && '↕'}
                                </button>
                              </div>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {Object.entries(
                            dataStates.currentPrices.reduce(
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
                            .sort((a, b) => {
                              // Sort outcomes first to ensure consistent comparison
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

                              // Sort by market name
                              if (pricesTableSort.type === 'market') {
                                return pricesTableSort.direction === 'asc'
                                  ? a[0].localeCompare(b[0])
                                  : b[0].localeCompare(a[0]);
                              }
                              // Sort by first outcome price
                              if (pricesTableSort.type === 'price1') {
                                const priceA = aPrices[0]?.latest_price || 0;
                                const priceB = bPrices[0]?.latest_price || 0;
                                return pricesTableSort.direction === 'asc'
                                  ? priceA - priceB
                                  : priceB - priceA;
                              }
                              // Sort by first outcome change
                              if (pricesTableSort.type === 'change1') {
                                const changeA = aPrices[0]?.pct_change_24h || 0;
                                const changeB = bPrices[0]?.pct_change_24h || 0;
                                return pricesTableSort.direction === 'asc'
                                  ? changeA - changeB
                                  : changeB - changeA;
                              }
                              // Sort by second outcome price
                              if (pricesTableSort.type === 'price2') {
                                const priceA = aPrices[1]?.latest_price || 0;
                                const priceB = bPrices[1]?.latest_price || 0;
                                return pricesTableSort.direction === 'asc'
                                  ? priceA - priceB
                                  : priceB - priceA;
                              }
                              // Sort by second outcome change
                              if (pricesTableSort.type === 'change2') {
                                const changeA = aPrices[1]?.pct_change_24h || 0;
                                const changeB = bPrices[1]?.pct_change_24h || 0;
                                return pricesTableSort.direction === 'asc'
                                  ? changeA - changeB
                                  : changeB - changeA;
                              }
                              // Default sort by first outcome price descending
                              const priceA = aPrices[0]?.latest_price || 0;
                              const priceB = bPrices[0]?.latest_price || 0;
                              return priceB - priceA;
                            })
                            .slice(0, uiStates.showAllMarkets ? undefined : 5)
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
                                <tr
                                  key={subMarket}
                                  className="hover:bg-gray-50"
                                >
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
                                    <span className="relative font-semibold text-gray-900 tabular-nums">
                                      {sortedPrices[0]?.latest_price < 1
                                        ? (
                                            sortedPrices[0]?.latest_price * 100
                                          ).toFixed(1) + '¢'
                                        : '$' +
                                          sortedPrices[0]?.latest_price.toFixed(
                                            3
                                          )}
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
                                        ? '+'
                                        : ''}
                                      {sortedPrices[0]?.pct_change_24h.toLocaleString(
                                        'en-US',
                                        {
                                          minimumFractionDigits: 1,
                                          maximumFractionDigits: 1
                                        }
                                      )}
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
                                    <span className="relative font-semibold text-gray-900 tabular-nums">
                                      {sortedPrices[1]?.latest_price < 1
                                        ? (
                                            sortedPrices[1]?.latest_price * 100
                                          ).toFixed(1) + '¢'
                                        : '$' +
                                          sortedPrices[1]?.latest_price.toFixed(
                                            3
                                          )}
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
                                        ? '+'
                                        : ''}
                                      {sortedPrices[1]?.pct_change_24h.toLocaleString(
                                        'en-US',
                                        {
                                          minimumFractionDigits: 1,
                                          maximumFractionDigits: 1
                                        }
                                      )}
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
                      dataStates.currentPrices.reduce(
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
                          onClick={toggleShowAllMarkets}
                          className="bg-[#1652f0] text-white hover:bg-[#1652f0]/90 text-xs px-3 py-1.5 rounded-full"
                        >
                          {uiStates.showAllMarkets
                            ? '- Show Less Markets'
                            : '+ Show More Markets'}
                        </Button>
                      </div>
                    )}
                  </div>
                </>
              )}

            <h2 className="text-2xl font-bold mb-4 text-gray-900">
              Price History
            </h2>
            {loadingStates.prices ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
              </div>
            ) : (
              <div className="mb-6">
                <TokenPriceLineChart
                  title="Token Prices Over Time"
                  subtitle="Historical prices for each outcome"
                  data={dataStates.priceData.filter(
                    (point: any) =>
                      uiStates.selectedQuestions.length === 0 ||
                      uiStates.selectedQuestions.includes(point.question)
                  )}
                  selectedEventTitle={eventStates.title}
                />
              </div>
            )}
            {loadingStates.markets ? (
              <div className="flex justify-center items-center h-64">
                {/* <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" /> */}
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
                    selectedEventTitle={eventStates.title}
                  />
                  <BarChartCard
                    title="Top 10 Losers"
                    subtitle="Largest total realized and unrealized losses by trader"
                    data={totalLossesBarChartData}
                    isLoss={true}
                    isMarketDashboard={true}
                    selectedEventTitle={eventStates.title}
                  />
                </div>

                {/* Top Holders Bar Charts */}
                <div className="mt-6">
                  <h2 className="text-2xl font-bold mb-4 text-gray-900">
                    Largest Holders
                  </h2>
                  {dataStates.topHolders && dataStates.topHolders.length > 0 ? (
                    <>
                      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-2">
                        {dataStates.topHolders
                          .filter(
                            (position) =>
                              uiStates.selectedQuestions.length === 0 ||
                              uiStates.selectedQuestions.includes(
                                position.question
                              )
                          )
                          .map((position, index) => (
                            <div
                              key={`${position.question}`}
                              className={
                                index >= 2 && !uiStates.showAllCharts
                                  ? 'hidden'
                                  : ''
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
                          .slice(0, uiStates.showAllCharts ? undefined : 2)}
                      </div>
                      {dataStates.topHolders.filter(
                        (position) =>
                          uiStates.selectedQuestions.length === 0 ||
                          uiStates.selectedQuestions.includes(position.question)
                      ).length > 2 && (
                        <div className="mt-4 text-center">
                          <Button
                            onClick={toggleShowAllCharts}
                            className="bg-[#1652f0] text-white hover:bg-[#1652f0]/90 text-xs px-3 py-1.5 rounded-full mb-6"
                          >
                            {uiStates.showAllCharts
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
                <div>
                  <h2 className="text-2xl font-bold mb-4 text-gray-900">
                    Positions
                  </h2>
                  {/* Add Trader and Question Filters */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <div>
                      <TraderFilter
                        traders={traders}
                        selectedTrader={uiStates.selectedTrader}
                        onSelect={handleTraderSelect}
                      />
                    </div>
                    <div>
                      <QuestionFilter
                        questions={questions}
                        selectedQuestions={uiStates.selectedQuestions}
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

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-[425px] rounded-xl border-2 border-card-foreground/8">
          <DialogHeader>
            <DialogTitle>Wanna keep this Watchlist?</DialogTitle>
            <DialogDescription>
              Just sign up in a few easy steps!
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <Button 
              onClick={() => {
                setShowDialog(false);
                login();
              }} 
              className="w-full border-border text-card rounded-xl bg-primary hover:bg-primary/90"
            >
              Create an account
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}

export default Detail;
