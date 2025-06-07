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
  MarketSummaryData,
  PerformerData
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
import { cn } from '@/utils';
import { OpenInterestLineChart } from '@/components/ui/Charts/OpenInterestLineChart';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '@/components/ui/accordion';
import { Filter, FilterX, X, Search } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import DateRangeFilter from '@/components/ui/Filters/DateRangeFilter';
import RangeFilter from '@/components/ui/Filters/RangeFilter';
import { format } from 'date-fns';
import { TradesColumns, Trade } from '@/components/ui/Activity/TradesColumns';
import { NewsFeed } from './NewsFeed';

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
      'hover:text-[#191919] hover:bg-gray-50',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#191919] focus-visible:ring-offset-0',
      'disabled:pointer-events-none disabled:opacity-50',
      'data-[state=active]:text-[#191919] data-[state=active]:font-semibold',
      'data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-[3px] data-[state=active]:after:bg-[#191919] data-[state=active]:after:rounded-b-sm',
      'data-[state=active]:bg-gradient-to-b data-[state=active]:from-[#191919]/10 data-[state=active]:to-[#191919]/5',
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
      'mt-6 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#191919] focus-visible:ring-offset-2',
      'animate-in fade-in-50 slide-in-from-bottom-1 duration-200',
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

// Define valid tabs for type safety and validation
const VALID_MARKET_TABS = [
  'overview',
  'prices',
  'positions',
  'openInterest',
  'trades'
];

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
    marketSummary: [] as MarketSummaryData[],
    performers: { winners: [], losers: [] } as PerformerData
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

  const { authenticated, login } = usePrivy();

  const {
    singleMarketDetailsQuery,
    marketPositionsQuery,
    marketHoldersQuery,
    marketPricesQuery,
    currentPricesQuery,
    updateFavorite,
    isUpdatingFavorite,
    userFavoriteMarketIdsQuery,
    marketOpenInterestQuery,
    marketSummaryQuery,
    activityTradesQuery,
    marketEventPerformersQuery
  } = usePolymarketData();

  const { data: openInterest, isLoading: openInterestLoading } =
    marketOpenInterestQuery(eventId, activeTab === 'openInterest');

  // Fetch market summary data
  const { data: marketSummary, isLoading: marketSummaryLoading } =
    marketSummaryQuery(eventId);

  // Fetch market event performers data
  const { data: performersData, isLoading: performersLoading } =
    marketEventPerformersQuery(eventId, activeTab === 'overview');

  // Fetch user's favorite market IDs
  const { data: favoriteMarketIds = [], isLoading: favoritesLoading } =
    userFavoriteMarketIdsQuery(authenticated && !!eventId);

  // Add loading states
  const loadingStates = {
    marketDetails: singleMarketDetailsQuery(eventId).isLoading,
    positions: marketPositionsQuery(
      eventId,
      uiStates.selectedTrader,
      activeTab === 'positions'
    ).isLoading,
    topHolders: marketHoldersQuery(eventId).isLoading,
    prices: marketPricesQuery(eventId, activeTab === 'prices').isLoading,
    currentPrices: currentPricesQuery(eventId, activeTab === 'prices')
      .isLoading,
    marketSummary: marketSummaryLoading,
    performers: performersLoading
  };

  const { data: singleMarketDetailsData } = singleMarketDetailsQuery(eventId);
  const { data: positions } = marketPositionsQuery(
    eventId,
    uiStates.selectedTrader,
    activeTab === 'positions'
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
    return favoriteMarketIds.includes(eventId);
  }, [favoriteMarketIds, eventId]);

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
      marketSummary: marketSummary?.data || [],
      performers: performersData?.data || { winners: [], losers: [] }
    }));
  }, [positions, topHolders, marketSummary, performersData]);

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
      <div className="flex-grow bg-[#191919]">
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
                      <div className="h-6 w-20 bg-[#191919]/30 rounded-full animate-pulse"></div>
                      <div className="h-6 w-24 bg-[#191919]/30 rounded-full animate-pulse"></div>
                      <div className="h-6 w-16 bg-[#191919]/30 rounded-full animate-pulse"></div>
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
                              className="flex items-center hover:shadow-md hover:shadow-white w-fit"
                            >
                              <img
                                src="/polymarket-icon.png"
                                alt="Polymarket"
                                className="h-6 w-6"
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
                              className="flex items-center hover:shadow-md hover:shadow-white w-fit"
                            >
                              <img
                                src="/polymarket-icon.png"
                                alt="Polymarket"
                                className="h-5 w-5 sm:h-6 sm:w-6"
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
                                className="bg-[#191919]/30 border border-white/20 px-3 py-1 rounded-full text-white/90 text-xs hover:bg-[#191919]/40 transition-colors"
                              >
                                {tag}
                              </a>
                            ))}
                          {eventStates.tags.length > 5 && (
                            <button
                              onClick={toggleShowAllTags}
                              className="bg-[#191919]/30 border border-white/20 px-3 py-1 rounded-full text-white/90 text-xs hover:bg-[#191919]/40"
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

                    {/* News Feed Section */}
                    {/* <div className="mt-4">
                      <NewsFeed
                        eventSlug={eventStates.slug}
                        eventTitle={eventStates.title}
                      />
                    </div> */}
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
                  <TabsTrigger value="trades">Trades</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="overview">
                {loadingStates.marketDetails || loadingStates.marketSummary ? (
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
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
                        barColor="#676767"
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
                        barColor="#676767"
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
                        barColor="#676767"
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
                          className="bg-[#191919] text-white hover:bg-[#191919]/90 text-xs px-3 py-1.5 rounded-full"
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
                    {loadingStates.performers ? (
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
                      </div>
                    ) : (
                      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                        <BarChartCard
                          title="Top 10 Winners"
                          subtitle="Largest total realized and unrealized profits by trader"
                          data={dataStates.performers.winners}
                          isLoss={false}
                          isMarketDashboard={true}
                          selectedEventTitle={eventStates.title}
                          barColor="#53B97C"
                        />
                        <BarChartCard
                          title="Top 10 Losers"
                          subtitle="Largest total realized and unrealized losses by trader"
                          data={dataStates.performers.losers}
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
                          <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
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
                                    barColor="#676767"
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
                                className="bg-[#191919] text-white hover:bg-[#191919]/90 text-xs px-3 py-1.5 rounded-full mb-6"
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
                    <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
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
                        className="data-[state=checked]:bg-[#191919]"
                      />
                      <Label htmlFor="trader-tags-toggle">
                        Show Trader Tags
                      </Label>
                    </div>
                  </div>

                  {loadingStates.positions ? (
                    <div className="overflow-hidden">
                      {/* Table Header Skeleton */}
                      <div className="border-b border-gray-200 bg-gray-50 py-3 px-4 grid grid-cols-8 gap-4">
                        {Array(8)
                          .fill(0)
                          .map((_, i) => (
                            <div
                              key={i}
                              className={`h-5 bg-gray-200 rounded animate-pulse ${i === 0 ? 'col-span-2' : ''}`}
                            ></div>
                          ))}
                      </div>
                      {/* Table Body Skeleton */}
                      <div className="divide-y divide-gray-200 bg-white">
                        {Array(5)
                          .fill(0)
                          .map((_, i) => (
                            <div
                              key={i}
                              className="py-3 px-4 grid grid-cols-8 gap-4 items-center"
                            >
                              {/* Column 1: Trader (Avatar + Name) */}
                              <div className="flex items-center space-x-2 col-span-2">
                                <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                                <div className="h-4 flex-1 bg-gray-200 rounded animate-pulse"></div>
                              </div>
                              {/* Other Columns (simple lines) */}
                              {Array(6)
                                .fill(0)
                                .map((_, j) => (
                                  <div
                                    key={j}
                                    className="h-4 bg-gray-200 rounded animate-pulse"
                                  ></div>
                                ))}
                            </div>
                          ))}
                      </div>
                    </div>
                  ) : (
                    <>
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
                    </>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="openInterest">
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                  <h2 className="text-2xl font-display mb-2 text-gray-800 border-b pb-2 border-gray-200 col-span-1 sm:col-span-2">
                    Open Interest History
                  </h2>
                  {openInterestLoading ? (
                    <div className="flex justify-center items-center h-64 col-span-1 sm:col-span-2">
                      <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
                    </div>
                  ) : openInterest &&
                    openInterest.data &&
                    openInterest.data.length > 0 ? (
                    <div className="mb-6 col-span-1 sm:col-span-2">
                      <OpenInterestLineChart
                        title="Open Interest Over Time"
                        subtitle="Daily total open interest for this market"
                        data={openInterest.data}
                      />
                    </div>
                  ) : !openInterestLoading ? (
                    <div className="text-center text-gray-500 py-8 col-span-1 sm:col-span-2">
                      No open interest data available for this market.
                    </div>
                  ) : null}
                </div>
              </TabsContent>

              <TabsContent value="trades">
                <div>
                  <h2 className="text-2xl font-display mt-2 mb-4 text-gray-800 border-b pb-2 border-gray-200">
                    Trade History
                  </h2>

                  {activeTab === 'trades' && (
                    <MarketTradesDashboard
                      eventId={eventId}
                      isActive={activeTab === 'trades'}
                    />
                  )}
                </div>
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

function MarketTradesDashboard({
  eventId,
  isActive
}: {
  eventId: string;
  isActive: boolean;
}) {
  const [tradesSorting, setTradesSorting] = useState<SortingState>([
    { id: 'trade_dttm', desc: true }
  ]);
  const [pageSize, setPageSize] = useState<number>(20);
  const { activityTradesQuery } = usePolymarketData();
  const [showTraderTags, setShowTraderTags] = useState<boolean>(false);

  // Filter states - temporary states for UI interaction
  const [valueRange, setValueRange] = useState<[number, number]>([0, 1000000]);
  const [tempValueRange, setTempValueRange] = useState<[number, number]>([
    0, 1000000
  ]);
  const [sideFilter, setSideFilter] = useState<string[]>([]);
  const [tempSideFilter, setTempSideFilter] = useState<string[]>([]);
  const [tradeDateRange, setTradeDateRange] = useState<
    [Date | null, Date | null]
  >([null, null]);
  const [tempTradeDateRange, setTempTradeDateRange] = useState<
    [Date | null, Date | null]
  >([null, null]);
  const [areFiltersOpen, setAreFiltersOpen] = useState<boolean>(false);
  const [isFilterDirty, setIsFilterDirty] = useState<boolean>(false);

  // Trader search states
  const [traderQuery, setTraderQuery] = useState<string>('');
  const [traderOptions, setTraderOptions] = useState<
    Array<{ trader_id: string; trader_name: string }>
  >([]);
  const [selectedTraders, setSelectedTraders] = useState<
    Array<{ trader_id: string; trader_name: string }>
  >([]);
  const [tempSelectedTraders, setTempSelectedTraders] = useState<
    Array<{ trader_id: string; trader_name: string }>
  >([]);
  const [loadingTraders, setLoadingTraders] = useState<boolean>(false);
  const [showTraderDropdown, setShowTraderDropdown] = useState<boolean>(false);
  const [traderSearchTimeout, setTraderSearchTimeout] =
    useState<NodeJS.Timeout | null>(null);

  // Trader search handler
  const handleTraderSearch = (query: string) => {
    setTraderQuery(query);
    if (traderSearchTimeout) clearTimeout(traderSearchTimeout);
    if (!query || query.length < 2) {
      setTraderOptions([]);
      setLoadingTraders(false);
      return;
    }
    setLoadingTraders(true);
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch('/api/traders-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query })
        });
        if (!response.ok) throw new Error('Failed to fetch traders');
        const data = await response.json();
        setTraderOptions(data.data || []);
      } catch (error) {
        console.error('Error searching traders:', error);
      } finally {
        setLoadingTraders(false);
      }
    }, 300);
    setTraderSearchTimeout(timeout);
  };

  // Trader selection helpers
  const isTraderSelected = (traderId: string) =>
    tempSelectedTraders.some((t) => t.trader_id === traderId);

  const toggleTraderSelection = (trader: {
    trader_id: string;
    trader_name: string;
  }) => {
    setTempSelectedTraders((prev) => {
      const isSelected = prev.some((t) => t.trader_id === trader.trader_id);
      return isSelected
        ? prev.filter((t) => t.trader_id !== trader.trader_id)
        : [...prev, trader];
    });
  };

  const removeTrader = (traderId: string) => {
    setTempSelectedTraders((prev) =>
      prev.filter((t) => t.trader_id !== traderId)
    );
  };

  // Prepare query params
  const queryParams = useMemo(
    () => ({
      event_id: eventId,
      min_value: valueRange[0] > 0 ? valueRange[0] : undefined,
      max_value: valueRange[1] < 1000000 ? valueRange[1] : undefined,
      side:
        sideFilter.length > 0
          ? sideFilter.map((s) => s.toLowerCase()).join(',')
          : undefined,
      start_date: tradeDateRange[0]
        ? format(tradeDateRange[0], 'yyyy-MM-dd')
        : undefined,
      end_date: tradeDateRange[1]
        ? format(tradeDateRange[1], 'yyyy-MM-dd')
        : undefined,
      trader_id:
        selectedTraders.length > 0
          ? selectedTraders.map((t) => t.trader_id).join(',')
          : undefined,
      sortBy: tradesSorting.length > 0 ? tradesSorting[0].id : undefined,
      sortDesc: tradesSorting.length > 0 ? tradesSorting[0].desc : undefined
    }),
    [
      eventId,
      valueRange,
      sideFilter,
      tradeDateRange,
      selectedTraders,
      tradesSorting
    ]
  );

  // Initialize temp filters on mount
  useEffect(() => {
    setTempSideFilter(sideFilter);
    setTempTradeDateRange(tradeDateRange);
    setTempSelectedTraders(selectedTraders);
  }, [sideFilter, tradeDateRange, selectedTraders]);

  // Fetch trades using the activity-trades API only when tab is active
  const { data: tradesData, isLoading: isLoadingTrades } = activityTradesQuery(
    queryParams,
    isActive // Only enable the query when tab is active
  );

  const trades = useMemo(() => tradesData?.data || [], [tradesData]);

  // Use the TradesColumns
  const columns = useMemo(
    () => TradesColumns({ showTraderTags }),
    [showTraderTags]
  );

  // Handle clicks outside the trader dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (showTraderDropdown) {
        const target = event.target as HTMLElement;
        if (!target.closest('.trader-dropdown')) {
          setShowTraderDropdown(false);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showTraderDropdown]);

  // Check if filters are dirty
  useEffect(() => {
    const valueRangeDirty =
      tempValueRange[0] !== valueRange[0] ||
      tempValueRange[1] !== valueRange[1];

    const sideFilterDirty =
      tempSideFilter.length !== sideFilter.length ||
      tempSideFilter.some((side) => !sideFilter.includes(side)) ||
      sideFilter.some((side) => !tempSideFilter.includes(side));

    const tradersFilterDirty =
      tempSelectedTraders.length !== selectedTraders.length ||
      tempSelectedTraders.some(
        (t) => !selectedTraders.some((st) => st.trader_id === t.trader_id)
      ) ||
      selectedTraders.some(
        (t) => !tempSelectedTraders.some((st) => st.trader_id === t.trader_id)
      );

    const tradeDateRangeDirty =
      tempTradeDateRange[0]?.getTime() !== tradeDateRange[0]?.getTime() ||
      tempTradeDateRange[1]?.getTime() !== tradeDateRange[1]?.getTime();

    setIsFilterDirty(
      valueRangeDirty ||
        sideFilterDirty ||
        tradersFilterDirty ||
        tradeDateRangeDirty
    );
  }, [
    tempValueRange,
    valueRange,
    tempSideFilter,
    sideFilter,
    tempSelectedTraders,
    selectedTraders,
    tempTradeDateRange,
    tradeDateRange
  ]);

  // Helper functions for filters
  const applyFilters = () => {
    setValueRange(tempValueRange);
    setSideFilter(tempSideFilter);
    setTradeDateRange(tempTradeDateRange);
    setSelectedTraders(tempSelectedTraders);
    setAreFiltersOpen(false);
  };

  const clearFilters = () => {
    setTempValueRange([0, 1000000]);
    setTempSideFilter([]);
    setTempTradeDateRange([null, null]);
    setTempSelectedTraders([]);
    setTraderQuery('');
    setIsFilterDirty(true);
  };

  const handleSideFilterChange = (sideValue: string) => {
    setTempSideFilter((prev) => {
      const isSelected = prev.includes(sideValue);
      return isSelected
        ? prev.filter((s) => s !== sideValue)
        : [...prev, sideValue];
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  const hasFilters = useMemo(
    () =>
      valueRange[0] > 0 ||
      valueRange[1] < 1000000 ||
      sideFilter.length > 0 ||
      selectedTraders.length > 0 ||
      tradeDateRange[0] !== null ||
      tradeDateRange[1] !== null,
    [valueRange, sideFilter, selectedTraders, tradeDateRange]
  );

  if (isLoadingTrades) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
      </div>
    );
  }

  return (
    <div className="pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          {/* Filters accordion */}
          <div className="relative">
            <Accordion
              type="single"
              collapsible
              value={areFiltersOpen ? 'filters' : undefined}
              onValueChange={(value) => setAreFiltersOpen(value === 'filters')}
            >
              <AccordionItem value="filters" className="border-none">
                <AccordionTrigger
                  className={cn(
                    'hover:no-underline px-4 py-2 text-sm font-medium border border-gray-200 rounded-lg',
                    'flex justify-center items-center gap-2 bg-white hover:bg-gray-50',
                    'focus:outline-none focus:ring-2 focus:ring-[#191919]/50',
                    hasFilters && 'text-[#191919]'
                  )}
                >
                  <Filter className="h-4 w-4 !rotate-0" />
                  <span>Filters</span>
                </AccordionTrigger>
                <AccordionContent className="w-[320px] sm:w-[600px] absolute z-50 mt-1 left-0">
                  <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xl space-y-4">
                    {/* Filter selections display */}
                    {(tempSideFilter.length > 0 ||
                      tempSelectedTraders.length > 0 ||
                      tempTradeDateRange[0] ||
                      tempTradeDateRange[1]) && (
                      <div className="pb-3 border-b border-gray-200">
                        <h3 className="font-medium text-sm mb-2 text-gray-700">
                          Selected Filters:
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {tempSideFilter.map((side) => (
                            <div
                              key={side}
                              className="flex items-center gap-1 bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs"
                            >
                              <span>
                                {side === 'BUY' ? '📈 Buy' : '📉 Sell'}
                              </span>
                              <button
                                onClick={() => handleSideFilterChange(side)}
                                className="text-orange-800 hover:text-orange-900"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                          {/* Display selected traders */}
                          {tempSelectedTraders.map((trader) => (
                            <div
                              key={trader.trader_id}
                              className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs"
                            >
                              <span>👤 {trader.trader_name}</span>
                              <button
                                onClick={() => removeTrader(trader.trader_id)}
                                className="text-blue-800 hover:text-blue-900"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                          {/* Display selected date range */}
                          {(tempTradeDateRange[0] || tempTradeDateRange[1]) && (
                            <div className="flex items-center gap-1 bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs">
                              <span>
                                📅{' '}
                                {tempTradeDateRange[0] && tempTradeDateRange[1]
                                  ? `${format(tempTradeDateRange[0], 'MMM d, yy')} - ${format(tempTradeDateRange[1], 'MMM d, yy')}`
                                  : tempTradeDateRange[0]
                                    ? `After ${format(tempTradeDateRange[0], 'MMM d, yy')}`
                                    : `Before ${format(tempTradeDateRange[1]!, 'MMM d, yy')}`}
                              </span>
                              <button
                                onClick={() =>
                                  setTempTradeDateRange([null, null])
                                }
                                className="text-purple-800 hover:text-purple-900"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Filters content */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {/* Trader search */}
                      <div className="trader-dropdown">
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Traders
                        </h3>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-500" />
                          </div>
                          <input
                            type="text"
                            placeholder="Search traders..."
                            value={traderQuery}
                            onChange={(e) => handleTraderSearch(e.target.value)}
                            onFocus={() => setShowTraderDropdown(true)}
                            className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#191919]/50"
                          />
                          {showTraderDropdown &&
                            (traderOptions.length > 0 || loadingTraders) && (
                              <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {loadingTraders ? (
                                  <div className="p-3 flex items-center justify-center">
                                    <Loader2 className="h-5 w-5 animate-spin text-[#191919]" />
                                  </div>
                                ) : (
                                  traderOptions.map((trader) => (
                                    <div
                                      key={trader.trader_id}
                                      className={cn(
                                        'p-2 hover:bg-gray-50 cursor-pointer text-sm',
                                        isTraderSelected(trader.trader_id) &&
                                          'bg-blue-50'
                                      )}
                                      onClick={() =>
                                        toggleTraderSelection(trader)
                                      }
                                    >
                                      <div className="flex items-center">
                                        <div
                                          className={cn(
                                            'w-4 h-4 mr-2 flex-shrink-0 border rounded',
                                            isTraderSelected(trader.trader_id)
                                              ? 'bg-[#191919] border-[#191919] flex items-center justify-center'
                                              : 'border-gray-300'
                                          )}
                                        >
                                          {isTraderSelected(
                                            trader.trader_id
                                          ) && (
                                            <svg
                                              className="w-3 h-3 text-white"
                                              fill="none"
                                              viewBox="0 0 24 24"
                                              stroke="currentColor"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M5 13l4 4L19 7"
                                              />
                                            </svg>
                                          )}
                                        </div>
                                        <div className="font-medium truncate">
                                          {trader.trader_name}
                                        </div>
                                      </div>
                                    </div>
                                  ))
                                )}
                              </div>
                            )}
                        </div>
                      </div>

                      {/* Side filter for Trades */}
                      <div>
                        <h3 className="font-medium text-sm mb-2 text-gray-700">
                          Trade Side
                        </h3>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="side-buy"
                              checked={tempSideFilter.includes('BUY')}
                              onCheckedChange={() =>
                                handleSideFilterChange('BUY')
                              }
                              className="data-[state=checked]:bg-[#191919]"
                            />
                            <label
                              htmlFor="side-buy"
                              className="text-sm text-gray-700 cursor-pointer"
                            >
                              Buy
                            </label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="side-sell"
                              checked={tempSideFilter.includes('SELL')}
                              onCheckedChange={() =>
                                handleSideFilterChange('SELL')
                              }
                              className="data-[state=checked]:bg-[#191919]"
                            />
                            <label
                              htmlFor="side-sell"
                              className="text-sm text-gray-700 cursor-pointer"
                            >
                              Sell
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Date Range Filter */}
                      <div>
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Trade Dates
                        </h3>
                        <DateRangeFilter
                          startDate={tempTradeDateRange[0]}
                          endDate={tempTradeDateRange[1]}
                          onSelect={(start, end) =>
                            setTempTradeDateRange([start, end])
                          }
                        />
                      </div>

                      {/* Value Range Filter - moved inside the grid */}
                      <div>
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Trade Value
                        </h3>
                        <RangeFilter
                          min={0}
                          max={1000000}
                          currentRange={tempValueRange}
                          onRangeChange={setTempValueRange}
                          formatValue={formatCurrency}
                        />
                      </div>
                    </div>

                    {/* Filter buttons */}
                    <div className="flex justify-between pt-3 gap-2">
                      <button
                        onClick={clearFilters}
                        className="px-3 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg flex-1 flex items-center justify-center gap-1"
                      >
                        <FilterX className="h-4 w-4" /> Clear Filters
                      </button>
                      <button
                        onClick={applyFilters}
                        disabled={!isFilterDirty}
                        className={cn(
                          'px-3 py-2 text-sm text-white bg-[#191919] rounded-lg flex-1 flex items-center justify-center gap-1',
                          isFilterDirty
                            ? 'hover:bg-[#191919]/90'
                            : 'opacity-50 cursor-not-allowed'
                        )}
                      >
                        <Filter className="h-4 w-4" /> Apply Filters
                      </button>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          {/* Add the Show Trader Tags toggle */}
          <div className="flex items-center space-x-2">
            <Switch
              id="trader-tags-toggle-market-trades"
              checked={showTraderTags}
              onCheckedChange={setShowTraderTags}
              aria-label="Toggle trader tags"
              className="data-[state=checked]:bg-[#191919]"
            />
            <Label
              htmlFor="trader-tags-toggle-market-trades"
              className="text-sm text-gray-700"
            >
              Show Tags
            </Label>
          </div>
        </div>
      </div>

      {trades.length > 0 ? (
        <>
          <DataTable
            columns={columns}
            data={trades}
            sorting={tradesSorting}
            onSortingChange={setTradesSorting}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
          />
          <p className="text-xs text-gray-500 mt-3 italic">
            Showing up to 1000 most recent trades.
          </p>
        </>
      ) : (
        <div className="text-gray-600 text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p>No trade data available for this market.</p>
        </div>
      )}
    </div>
  );
}
