'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2, StarIcon } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Button } from '@/components/ui/Button/Button';
import TraderFilter from '@/components/ui/Filters/TraderFilter';
import QuestionFilter from '@/components/ui/Filters/QuestionFilter';
import { BarChartCard } from '@/components/ui/Charts/BarChartCard';
import {
  Item,
  TopHolder,
  MarketDetailProps,
  MarketStats,
  MarketSummaryData
} from '@/utils/types';
import { DetailColumns } from './DetailColumns';
import { TokenPriceLineChart } from '@/components/ui/Charts/TokenPriceLineChart';
import { usePolymarketData } from '@/context/DataContext';
import { PriceCardsTable } from './PriceCardsTable';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { usePrivy } from '@privy-io/react-auth';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';
import { OpenInterestLineChart } from '@/components/ui/Charts/OpenInterestLineChart';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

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

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'inline-flex h-9 md:h-11 items-center justify-center p-0.5 bg-white border border-gray-200 shadow-sm w-auto overflow-x-auto md:overflow-x-visible rounded-xl',
      className
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center whitespace-nowrap px-3 md:px-6 py-1 md:py-2 text-sm font-medium text-gray-600 transition-all duration-200',
      'hover:text-[#1652f0] hover:bg-gray-50',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1652f0] focus-visible:ring-offset-0',
      'disabled:pointer-events-none disabled:opacity-50',
      'data-[state=active]:text-[#1652f0] data-[state=active]:font-semibold',
      'data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-[3px] data-[state=active]:after:bg-[#1652f0] data-[state=active]:after:rounded-b-sm',
      'data-[state=active]:bg-gradient-to-b data-[state=active]:from-[#1652f0]/10 data-[state=active]:to-[#1652f0]/5',
      'relative flex-shrink-0 rounded-t-md',
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      'mt-6 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1652f0] focus-visible:ring-offset-2',
      'animate-in fade-in-50 slide-in-from-bottom-1 duration-200',
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

// Define valid tabs for type safety and validation
const VALID_MARKET_TABS = ['overview', 'prices', 'positions', 'openInterest'];

export function Detail({
  eventId,
  eventTitle,
  eventDescription
}: MarketDetailProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Function to get tab from hash or default
  const getTabFromHash = () => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.substring(1);
      if (VALID_MARKET_TABS.includes(hash)) {
        return hash;
      }
    }
    return 'overview'; // Default tab
  };

  const [activeTab, setActiveTab] = useState<string>('overview'); // Initialize with default

  // Effect to set initial tab based on hash after mount
  useEffect(() => {
    setActiveTab(getTabFromHash());
  }, []); // Run only once after mount

  // Handler to update state and URL hash
  const handleTabChange = (value: string) => {
    if (VALID_MARKET_TABS.includes(value)) {
      setActiveTab(value);
      router.push(`${pathname}#${value}`, { scroll: false });
    }
  };

  // Group event-related states
  const [eventStates, setEventStates] = useState({
    title: eventTitle || '',
    slug: '',
    description: eventDescription || '',
    volume: 0,
    totalOpenInterest: 0,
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
    marketSummary: [] as MarketSummaryData[]
  });

  // Group UI control states
  const [uiStates, setUiStates] = useState({
    selectedTrader: null as string | null,
    selectedQuestions: [] as string[],
    showAllCharts: false,
    showAllMarkets: false,
    showAllSummaryCharts: false,
    showTraderTags: true
  });

  // Table sorting state
  const [marketsSorting, setMarketsSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);

  const {
    singleMarketDetailsQuery,
    marketPositionsQuery,
    marketHoldersQuery,
    marketPricesQuery,
    currentPricesQuery,
    updateFavorite,
    isUpdatingFavorite,
    marketQuery,
    marketOpenInterestQuery,
    marketSummaryQuery
  } = usePolymarketData();

  const { data: openInterest, isLoading: openInterestLoading } =
    marketOpenInterestQuery(eventId, activeTab === 'openInterest');

  // Fetch market summary data
  const { data: marketSummary, isLoading: marketSummaryLoading } =
    marketSummaryQuery(eventId);

  const { data: marketData = [], isLoading } = marketQuery(true);

  // Add loading states
  const loadingStates = {
    marketDetails: singleMarketDetailsQuery(eventId).isLoading,
    positions: marketPositionsQuery(eventId, uiStates.selectedTrader).isLoading,
    topHolders: marketHoldersQuery(eventId).isLoading,
    prices: marketPricesQuery(eventId, activeTab === 'prices').isLoading,
    currentPrices: currentPricesQuery(eventId, activeTab === 'prices')
      .isLoading,
    marketSummary: marketSummaryLoading
  };

  const { data: singleMarketDetailsData } = singleMarketDetailsQuery(eventId);
  const { data: positions } = marketPositionsQuery(
    eventId,
    uiStates.selectedTrader
  );
  const { data: topHolders } = marketHoldersQuery(eventId);
  const { data: priceData, isLoading: pricesLoading } = marketPricesQuery(
    eventId,
    activeTab === 'prices'
  );
  const { data: currentPrices, isLoading: currentPricesLoading } =
    currentPricesQuery(eventId, activeTab === 'prices');

  // Find if this market is favorited
  const isFavorite = React.useMemo(() => {
    return marketData.some(
      (market: MarketStats) => market.event_id === eventId && market.isFavorite
    );
  }, [marketData, eventId]);

  const { authenticated, login } = usePrivy();
  const [showDialog, setShowDialog] = React.useState(false);

  // Update event states
  useEffect(() => {
    if (singleMarketDetailsData?.data?.[0]) {
      const [eventDetails] = singleMarketDetailsData.data;
      setEventStates({
        title: eventTitle || eventDetails.title || '',
        slug: eventDetails.slug || '',
        description: eventDescription || eventDetails.description || '',
        volume: eventDetails.volume || 0,
        totalOpenInterest: eventDetails.total_open_interest || 0,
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
  }, [singleMarketDetailsData, eventTitle, eventDescription]);

  // Update data states
  useEffect(() => {
    setDataStates((prev) => ({
      ...prev,
      items: positions?.data || [],
      topHolders: topHolders?.data || [],
      marketSummary: marketSummary?.data || []
    }));
  }, [positions, topHolders, marketSummary]);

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

  const toggleShowAllSummaryCharts = () => {
    setUiStates((prev) => ({
      ...prev,
      showAllSummaryCharts: !prev.showAllSummaryCharts
    }));
  };

  const toggleShowTraderTags = () => {
    setUiStates((prev) => ({
      ...prev,
      showTraderTags: !prev.showTraderTags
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

  // Prepare data for the new bar charts
  const summaryPriceData = useMemo(() => {
    return (
      marketSummary?.data
        ?.map((item: MarketSummaryData) => ({
          trader: item.name,
          value: item.price,
          icon_url: item.icon_url
        }))
        .sort(
          (a: { value: number }, b: { value: number }) => b.value - a.value
        ) || []
    );
  }, [marketSummary]);

  const summaryVolumeData = useMemo(() => {
    return (
      marketSummary?.data
        ?.map((item: MarketSummaryData) => ({
          trader: item.name,
          value: item.volume,
          icon_url: item.icon_url
        }))
        .sort(
          (a: { value: number }, b: { value: number }) => b.value - a.value
        ) || []
    );
  }, [marketSummary]);

  const summaryOpenInterestData = useMemo(() => {
    return (
      marketSummary?.data
        ?.map((item: MarketSummaryData) => ({
          trader: item.name,
          value: item.open_interest,
          icon_url: item.icon_url
        }))
        .sort(
          (a: { value: number }, b: { value: number }) => b.value - a.value
        ) || []
    );
  }, [marketSummary]);

  // Function to calculate dynamic chart height
  const calculateChartHeight = (dataLength: number): number => {
    const baseHeight = 30; // Base height for the chart
    const heightPerBar = 30; // Increased height per bar for better label spacing
    const maxHeight = 1000; // Increased maximum height to accommodate more bars
    if (dataLength === 0) return baseHeight; // Handle empty data case
    return Math.min(maxHeight, baseHeight + dataLength * heightPerBar);
  };

  // Combined loading state for Prices tab
  const pricesTabLoading = currentPricesLoading || pricesLoading;

  return (
    <main>
      <div className="flex-grow bg-[#1652f0]">
        <div className="max-w-7xl mx-auto pt-8 sm:px-6 lg:px-8">
          <div className="px-4 pb-6 sm:px-0">
            <div className="grid grid-cols-1 gap-4">
              <div>
                {loadingStates.marketDetails ? (
                  <>
                    <div className="flex items-start gap-4 mb-2">
                      {/* Icon Skeleton */}
                      <div className="h-8 w-8 sm:h-12 sm:w-12 rounded-full bg-white/20 animate-pulse"></div>
                      <div className="flex-1">
                        <div className="flex items-start gap-4 justify-between mb-1">
                          <div className="flex items-start gap-2">
                            {/* Title Skeleton */}
                            <div className="h-8 sm:h-10 w-48 sm:w-72 bg-white/20 rounded animate-pulse -mt-1"></div>
                            {/* Polymarket Link Skeleton */}
                            <div className="h-7 w-7 bg-white/10 rounded-lg animate-pulse"></div>
                            {/* Favorite Button Skeleton */}
                            <div className="h-8 w-8 bg-white/10 rounded-full animate-pulse"></div>
                          </div>
                        </div>
                        {/* Status Skeleton */}
                        <div className="h-4 w-16 bg-white/20 rounded-full animate-pulse mt-2"></div>
                      </div>
                    </div>
                    {/* Stats Cards Skeleton */}
                    <div className="grid grid-cols-2 sm:flex sm:flex-row flex-wrap gap-3 mt-4 mb-4">
                      <div className="h-14 w-24 bg-white/10 rounded-xl animate-pulse"></div>
                      <div className="h-14 w-32 bg-white/10 rounded-xl animate-pulse"></div>
                      <div className="h-14 w-28 bg-white/10 rounded-xl animate-pulse"></div>
                      <div className="h-14 w-36 bg-white/10 rounded-xl animate-pulse"></div>
                    </div>
                    {/* Tags Skeleton */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <div className="h-6 w-20 bg-[#1652f0]/30 rounded-full animate-pulse"></div>
                      <div className="h-6 w-24 bg-[#1652f0]/30 rounded-full animate-pulse"></div>
                      <div className="h-6 w-16 bg-[#1652f0]/30 rounded-full animate-pulse"></div>
                    </div>
                    {/* Description Skeleton */}
                    <div className="my-4">
                      <div className="h-4 w-full bg-white/20 rounded animate-pulse mb-2"></div>
                      <div className="h-4 w-3/4 bg-white/20 rounded animate-pulse"></div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-start gap-4 mb-2">
                      {eventStates.icon && (
                        <img
                          src={eventStates.icon}
                          alt="Event Icon"
                          className="h-8 w-8 sm:h-12 sm:w-12 rounded-full border-2 border-white"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between mb-1">
                          <h1 className="text-2xl sm:text-4xl font-display text-white -mt-1">
                            {eventStates.title || 'Market Details'}
                          </h1>
                          <div className="hidden sm:flex items-center gap-3 mt-2 sm:mt-0">
                            <a
                              href={`https://polymarket.com/event/${eventStates.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-1 py-1 rounded-lg hover:bg-white/20 transition-colors w-fit border border-white/20"
                            >
                              <img
                                src="/polymarket-icon.png"
                                alt="Polymarket"
                                className="h-5 w-5 drop-shadow-xl"
                              />
                            </a>
                            <button
                              onClick={handleFavoriteClick}
                              disabled={isUpdatingFavorite}
                              className="p-1 hover:bg-white/10 rounded-full transition-colors"
                            >
                              {isUpdatingFavorite ? (
                                <Loader2 className="h-6 w-6 animate-spin text-white" />
                              ) : (
                                <StarIcon
                                  className={`h-6 w-6 transition-colors ${isFavorite ? 'text-yellow-500 fill-yellow-500 drop-shadow-[0_0_4px_rgba(234,179,8,0.5)]' : 'text-white'}`}
                                />
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`${eventStates.closed ? 'bg-red-500/90' : 'bg-green-500/90'} text-white text-xs px-2 py-0.5 rounded-full`}
                          >
                            {eventStates.closed ? 'Closed' : 'Active'}
                          </span>
                          <div className="flex sm:hidden items-center gap-2 ml-2">
                            <a
                              href={`https://polymarket.com/event/${eventStates.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm p-0.5 sm:px-2 rounded-lg hover:bg-white/20 transition-colors w-fit border border-white/20"
                            >
                              <img
                                src="/polymarket-icon.png"
                                alt="Polymarket"
                                className="h-4 w-4 sm:h-5 sm:w-5 drop-shadow-xl"
                              />
                            </a>
                            <button
                              onClick={handleFavoriteClick}
                              disabled={isUpdatingFavorite}
                              className="p-1 hover:bg-white/10 rounded-full transition-colors"
                            >
                              {isUpdatingFavorite ? (
                                <Loader2 className="h-6 w-6 animate-spin text-white" />
                              ) : (
                                <StarIcon
                                  className={`h-4 w-4 sm:h-6 sm:w-6 transition-colors ${isFavorite ? 'text-yellow-500 fill-yellow-500 drop-shadow-[0_0_4px_rgba(234,179,8,0.5)]' : 'text-white'}`}
                                />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:flex sm:flex-row flex-wrap gap-3 mt-4 mb-4">
                      {/* Volume Card */}
                      <div className="flex flex-col sm:w-auto">
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 shadow border border-white/10">
                          <div>
                            <span className="text-white/70 text-xs">
                              Volume
                            </span>
                            <div className="text-white font-semibold">
                              $
                              {Math.round(
                                Number(eventStates.volume)
                              ).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Open Interest Card */}
                      <div className="flex flex-col sm:w-auto">
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 shadow border border-white/10">
                          <div>
                            <span className="text-white/70 text-xs">
                              Open Interest
                            </span>
                            <div className="text-white font-semibold">
                              $
                              {Math.round(
                                Number(eventStates.totalOpenInterest)
                              ).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* End Date Card */}
                      {eventStates.endDate && (
                        <div className="flex flex-col sm:w-auto">
                          <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 shadow border border-white/10">
                            <div>
                              <span className="text-white/70 text-xs">
                                Ends
                              </span>
                              <div className="text-white font-semibold">
                                {new Date(
                                  eventStates.endDate
                                ).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Creator Card */}
                      {eventStates.creator &&
                        eventStates.creator !== 'None' && (
                          <div className="flex flex-col sm:w-auto">
                            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 shadow border border-white/10">
                              <div>
                                <span className="text-white/70 text-xs">
                                  Created by
                                </span>
                                <div className="text-white font-semibold">
                                  <a
                                    href={`/creators/${encodeURIComponent(eventStates.creator)}`}
                                    className="hover:text-blue-300 transition-colors"
                                  >
                                    {eventStates.creator}
                                  </a>
                                </div>
                              </div>
                            </div>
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
                                eventStates.description.length > 100
                                  ? '...'
                                  : ''
                              }`}
                        </p>
                        {eventStates.description.length > 100 && (
                          <button
                            onClick={toggleShowFullDescription}
                            className="text-white/90 text-sm mt-1 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded-md transition-colors inline-flex items-center gap-1"
                          >
                            {eventStates.showFullDescription ? (
                              <>
                                <span className="font-semibold">-</span> Show
                                less
                              </>
                            ) : (
                              <>
                                <span className="font-semibold">+</span> Show
                                more
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
          <div className="px-4 py-6 mb-8 sm:px-0">
            <Tabs
              value={activeTab}
              className="w-full"
              onValueChange={handleTabChange}
            >
              <div className="flex justify-start mb-6">
                <TabsList className="relative bg-white border border-gray-200">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="prices">Prices</TabsTrigger>
                  <TabsTrigger value="positions">Positions</TabsTrigger>
                  <TabsTrigger value="openInterest">Open Interest</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="overview">
                {loadingStates.marketDetails || loadingStates.marketSummary ? (
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
                  </div>
                ) : (
                  <>
                    {/* Add Market Summary Charts */}
                    <h2 className="text-2xl font-display mb-6 text-gray-800 border-b pb-2 border-gray-200">
                      Market Summary
                    </h2>
                    <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-4">
                      <BarChartCard
                        title="Current Prices"
                        subtitle="Price per share for each outcome"
                        data={summaryPriceData.slice(
                          0,
                          uiStates.showAllSummaryCharts ? undefined : 5
                        )}
                        isLoss={false}
                        isMarketDashboard={true}
                        labelKey="trader"
                        isPercentage={true}
                        barColor="#1652f0"
                        chartHeight={calculateChartHeight(
                          Math.min(
                            summaryPriceData.length,
                            uiStates.showAllSummaryCharts
                              ? summaryPriceData.length
                              : 5
                          )
                        )}
                        selectedEventTitle={eventStates.title}
                      />
                      <BarChartCard
                        title="Volume"
                        subtitle="Total volume traded for each outcome"
                        data={summaryVolumeData.slice(
                          0,
                          uiStates.showAllSummaryCharts ? undefined : 5
                        )}
                        isLoss={false}
                        isMarketDashboard={true}
                        labelKey="trader"
                        barColor="#1652f0"
                        chartHeight={calculateChartHeight(
                          Math.min(
                            summaryVolumeData.length,
                            uiStates.showAllSummaryCharts
                              ? summaryVolumeData.length
                              : 5
                          )
                        )}
                        selectedEventTitle={eventStates.title}
                      />
                      <BarChartCard
                        title="Open Interest"
                        subtitle="Total open interest for each outcome"
                        data={summaryOpenInterestData.slice(
                          0,
                          uiStates.showAllSummaryCharts ? undefined : 5
                        )}
                        isLoss={false}
                        isMarketDashboard={true}
                        labelKey="trader"
                        barColor="#1652f0"
                        chartHeight={calculateChartHeight(
                          Math.min(
                            summaryOpenInterestData.length,
                            uiStates.showAllSummaryCharts
                              ? summaryOpenInterestData.length
                              : 5
                          )
                        )}
                        selectedEventTitle={eventStates.title}
                      />
                    </div>
                    {(summaryPriceData.length > 5 ||
                      summaryVolumeData.length > 5 ||
                      summaryOpenInterestData.length > 5) && (
                      <div className="text-center mb-8">
                        <Button
                          onClick={toggleShowAllSummaryCharts}
                          className="bg-[#1652f0] text-white hover:bg-[#1652f0]/90 text-xs px-3 py-1.5 rounded-full"
                        >
                          {uiStates.showAllSummaryCharts
                            ? '- Show Less Markets'
                            : '+ Show All Markets'}
                        </Button>
                      </div>
                    )}

                    {/* Winners & Losers Charts */}
                    <h2 className="text-2xl font-display mb-6 text-gray-800 border-b pb-2 border-gray-200">
                      Winners & Losers
                    </h2>
                    {loadingStates.positions ? (
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
                      </div>
                    ) : (
                      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                        <BarChartCard
                          title="Top 10 Winners"
                          subtitle="Largest total realized and unrealized profits by trader"
                          data={totalGainsBarChartData}
                          isLoss={false}
                          isMarketDashboard={true}
                          selectedEventTitle={eventStates.title}
                          barColor="#22c55e"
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
                    )}

                    {/* Top Holders Bar Charts */}
                    <div className="mt-6">
                      <h2 className="text-2xl font-display mb-6 text-gray-800 border-b pb-2 border-gray-200">
                        Largest Holders
                      </h2>
                      {loadingStates.topHolders ? (
                        <div className="flex justify-center items-center h-64">
                          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
                        </div>
                      ) : dataStates.topHolders &&
                        dataStates.topHolders.length > 0 ? (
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
                                    selectedEventTitle={eventStates.title}
                                  />
                                </div>
                              ))
                              .slice(0, uiStates.showAllCharts ? undefined : 2)}
                          </div>
                          {dataStates.topHolders.filter(
                            (position) =>
                              uiStates.selectedQuestions.length === 0 ||
                              uiStates.selectedQuestions.includes(
                                position.question
                              )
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
                        <div className="text-center text-gray-500 py-8">
                          No holder data available for this market.
                        </div>
                      )}
                    </div>
                  </>
                )}
              </TabsContent>

              <TabsContent value="prices">
                {pricesTabLoading ? (
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
                  </div>
                ) : (
                  <>
                    {/* Price Cards Section */}
                    {currentPrices?.data && currentPrices.data.length > 0 ? (
                      <PriceCardsTable
                        currentPrices={currentPrices.data}
                        showAllMarkets={uiStates.showAllMarkets}
                        toggleShowAllMarkets={toggleShowAllMarkets}
                      />
                    ) : null}

                    {/* Price History Section */}
                    {priceData?.data && priceData.data.length > 0 && (
                      <h2 className="text-2xl font-display mt-6 mb-6 text-gray-800 border-b pb-2 border-gray-200">
                        Price History
                      </h2>
                    )}
                    {priceData?.data && priceData.data.length > 0 ? (
                      <div className="mb-6">
                        <TokenPriceLineChart
                          title="Token Prices Over Time"
                          subtitle="Historical prices for each outcome"
                          data={priceData.data.filter(
                            (point: any) =>
                              uiStates.selectedQuestions.length === 0 ||
                              uiStates.selectedQuestions.includes(
                                point.question
                              )
                          )}
                          selectedEventTitle={eventStates.title}
                        />
                      </div>
                    ) : (
                      <div className="text-center text-gray-500 py-8">
                        No price history available for this market.
                      </div>
                    )}
                  </>
                )}
              </TabsContent>

              <TabsContent value="positions">
                {loadingStates.marketDetails ? (
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
                  </div>
                ) : (
                  <>
                    {/* Trader Positions Table */}
                    <div>
                      <h2 className="text-2xl font-display mb-6 text-gray-800 border-b pb-2 border-gray-200 mt-8">
                        Positions
                      </h2>
                      {/* Add Trader and Question Filters */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 items-center">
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
                        {/* Toggle Switch for Trader Tags */}
                        <div className="flex items-center space-x-2 text-gray-700">
                          <Switch
                            id="trader-tags-toggle"
                            checked={uiStates.showTraderTags}
                            onCheckedChange={toggleShowTraderTags}
                            className="data-[state=checked]:bg-[#1652f0]"
                          />
                          <Label htmlFor="trader-tags-toggle">
                            Show Trader Tags
                          </Label>
                        </div>
                      </div>
                      <DataTable
                        columns={DetailColumns({
                          showTraderTags: uiStates.showTraderTags
                        })}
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
              </TabsContent>

              <TabsContent value="openInterest">
                {!openInterestLoading &&
                  openInterest &&
                  openInterest.data &&
                  openInterest.data.length > 0 && (
                    <h2 className="text-2xl font-display mb-6 text-gray-800 border-b pb-2 border-gray-200">
                      Open Interest History
                    </h2>
                  )}
                {openInterestLoading ? (
                  <div className="flex justify-center items-center h-64 flex-col">
                    <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
                    <span className="text-gray-500 mt-4">
                      Give me 5 seconds...
                    </span>
                  </div>
                ) : openInterest &&
                  openInterest.data &&
                  openInterest.data.length > 0 ? (
                  <div className="mb-6">
                    <OpenInterestLineChart
                      title="Open Interest Over Time"
                      subtitle="Daily total open interest for this market"
                      data={openInterest.data}
                    />
                  </div>
                ) : !openInterestLoading ? (
                  <div className="text-center text-gray-500 py-8">
                    No open interest data available for this market.
                  </div>
                ) : null}
              </TabsContent>
            </Tabs>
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
