'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { CalculatorIcon, Loader2, DollarSign, StarIcon } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DetailColumns } from './DetailColumns';
import EventTitleFilter from '@/components/ui/Filters/EventTitleFilter';
import QuestionFilter from '@/components/ui/Filters/QuestionFilter';
import TagFilter from '@/components/ui/Filters/TagFilter';
import DateRangeFilter from '@/components/ui/Filters/DateRangeFilter';
import PieChartCard from '@/components/ui/Charts/PieChartCard';
import { ChartConfig } from '@/components/ui/Chart';
import { BarChartCard } from '@/components/ui/Charts/BarChartCard';
import { LineChartCard } from '@/components/ui/Charts/LineChartCard';
import { Item, PnLDataPoint } from '@/utils/types';
import { HistoryColumns } from './HistoryColumns';
import type { HistoryItem } from './HistoryColumns';
import { usePrivy } from '@privy-io/react-auth';
import { usePolymarketData } from '@/context/DataContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface Props {
  traderId: string;
}

const useTagBarData = (
  filteredItems: Item[],
  isWinning: boolean,
  selectedTags: string[]
) => {
  return useMemo(() => {
    const tagValueMap = new Map<string, number>();

    // First pass: calculate net values for each tag
    filteredItems.forEach((item) => {
      const totalGain = Number(item.overall_gain_usd || 0);
      const tags = item.tags?.split(';').map((tag) => tag.trim()) || [];

      // If we have selected tags, use those, otherwise use all tags
      if (selectedTags.length > 0) {
        const relevantTag =
          tags.find((tag) => selectedTags.includes(tag)) ||
          tags[1] ||
          tags[0] ||
          'Unknown';
        if (relevantTag && relevantTag !== 'All') {
          tagValueMap.set(
            relevantTag,
            (tagValueMap.get(relevantTag) || 0) + totalGain
          );
        }
      } else {
        // When no tags selected, aggregate net gains/losses for all tags
        tags.forEach((tag) => {
          if (tag && tag !== 'All') {
            tagValueMap.set(tag, (tagValueMap.get(tag) || 0) + totalGain);
          }
        });
      }
    });

    // Filter by winning/losing based on net value
    const filteredEntries = Array.from(tagValueMap.entries()).filter(
      ([_, value]) => (isWinning ? value > 0 : value < 0)
    );

    return filteredEntries
      .sort((a, b) => (isWinning ? b[1] - a[1] : a[1] - b[1])) // Sort by absolute value for losses
      .slice(0, 10)
      .map(([event_title, value]) => ({
        event_title,
        value: Number(Math.abs(value).toFixed(2)), // Use absolute value for display
        event_id: `tags/${encodeURIComponent(event_title)}` // Using tags/ prefix for proper linking
      }));
  }, [filteredItems, isWinning, selectedTags]);
};

const pieChartConfigGains = {
  value: {
    label: 'Current Value'
  }
} satisfies ChartConfig;

const pieChartConfigShares = {
  value: {
    label: 'Current Shares'
  }
} satisfies ChartConfig;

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

const Detail = ({ traderId }: Props) => {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<string>('current');
  const { authenticated, login } = usePrivy();
  const [showDialog, setShowDialog] = React.useState(false);
  const { updateFavorite, traderDetailsQuery, traderPnlQuery } =
    usePolymarketData();
  const { data: traderData } = traderDetailsQuery(traderId);
  const { data: traderPnlData } = traderPnlQuery();
  const [isPendingFavorite, setIsPendingFavorite] = useState(false);

  // Get trader data from leaderboard
  const traderInfo = useMemo(() => {
    if (!traderData?.data?.[0]) return null;
    return traderData.data[0];
  }, [traderData]);

  // Check if trader is favorited
  const isFavorite = useMemo(() => {
    if (!traderPnlData) return false;

    return (
      traderPnlData?.some(
        (trader: any) => trader.trader === traderId && trader.isFavorite
      ) || false
    );
  }, [traderPnlData, traderId]);

  // Memoize URL param parsing
  const initialEventTitles = useMemo(() => {
    const eventsParam = searchParams.get('events');
    return eventsParam ? eventsParam.split(',') : [];
  }, [searchParams]);

  const initialQuestions = useMemo(() => {
    const questionParam = searchParams.get('question');
    return questionParam ? questionParam.split(',') : [];
  }, [searchParams]);

  const initialTags = useMemo(() => {
    const tagsParam = searchParams.get('tags');
    return tagsParam ? tagsParam.split(',') : [];
  }, [searchParams]);

  // Group related state
  const [items, setItems] = useState<Item[]>([]);
  const [selectedTraderName, setSelectedTraderName] = useState<string>('');

  // Group loading states
  const [loadingStates, setLoadingStates] = useState({
    markets: true,
    pnl: true,
    value: true,
    history: true
  });

  // Group filter states
  const [filterStates, setFilterStates] = useState({
    eventTitles: initialEventTitles,
    questions: initialQuestions,
    tags: initialTags,
    historicalEventTitle: null as string | null,
    startDate: null as Date | null,
    endDate: null as Date | null
  });

  // Group data states
  const [dataStates, setDataStates] = useState({
    polymarketPnL: null as number | null,
    polymarketValue: null as number | null,
    pnlHistory: [] as PnLDataPoint[],
    historyItems: [] as HistoryItem[]
  });

  const [tradersSorting, setTradersSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);
  const [historySorting, setHistorySorting] = useState<SortingState>([
    { id: 'dt', desc: true }
  ]);

  const getUniqueEventTitles = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.event_title))).sort();
  }, [items]);

  const getUniqueQuestions = useMemo(() => {
    if (filterStates.eventTitles.length === 0) {
      return Array.from(new Set(items.map((item) => item.question))).sort();
    }
    return Array.from(
      new Set(
        items
          .filter((item) => filterStates.eventTitles.includes(item.event_title))
          .map((item) => item.question)
      )
    ).sort();
  }, [items, filterStates.eventTitles]);

  const getUniqueTags = useMemo(() => {
    const allTags = items
      .flatMap((item) => item.tags?.split(';').map((tag) => tag.trim()) || [])
      .filter((tag) => tag && tag !== 'All');
    return Array.from(new Set(allTags)).sort();
  }, [items]);

  const handleEventTitleSelect = (eventTitles: string[]) => {
    setFilterStates({ ...filterStates, eventTitles });
  };

  const handleQuestionSelect = (questions: string[]) => {
    setFilterStates({ ...filterStates, questions });
  };

  const handleTagSelect = (tags: string[]) => {
    setFilterStates({ ...filterStates, tags });
  };

  const filteredItems = useFilteredItems(
    items,
    filterStates.questions,
    filterStates.eventTitles,
    filterStates.tags
  );

  const { gains: totalGainsBarChartData, losses: totalLossesBarChartData } =
    useTotalGainsLossesBarChartData(
      items,
      filterStates.questions,
      filterStates.eventTitles,
      filterStates.tags
    )();

  const currentValuePieChartData = usePieData(
    filteredItems,
    'current_value',
    false
  )();

  const currentSharesPieChartData = usePieData(
    filteredItems,
    'current_shares',
    false
  )();

  const filteredPnlHistory = useMemo(() => {
    return dataStates.pnlHistory.filter((item) => {
      const itemDate = new Date(item.dt);
      if (filterStates.startDate && itemDate < filterStates.startDate)
        return false;
      if (filterStates.endDate) {
        const endOfDay = new Date(filterStates.endDate);
        endOfDay.setHours(23, 59, 59, 999);
        if (itemDate > endOfDay) return false;
      }
      return true;
    });
  }, [dataStates.pnlHistory, filterStates.startDate, filterStates.endDate]);

  const filteredHistoryItems = useMemo(() => {
    return dataStates.historyItems.filter((item) => {
      const itemDate = new Date(item.dt);
      if (filterStates.startDate && itemDate < filterStates.startDate)
        return false;
      if (filterStates.endDate) {
        const endOfDay = new Date(filterStates.endDate);
        endOfDay.setHours(23, 59, 59, 999);
        if (itemDate > endOfDay) return false;
      }
      return true;
    });
  }, [dataStates.historyItems, filterStates.startDate, filterStates.endDate]);

  const winningTagsData = useTagBarData(filteredItems, true, filterStates.tags);
  const losingTagsData = useTagBarData(filteredItems, false, filterStates.tags);

  const handleFavoriteClick = async () => {
    if (!authenticated) {
      setShowDialog(true);
      return;
    }

    try {
      setIsPendingFavorite(true);

      // Call the API
      await updateFavorite({
        traderId: traderId,
        isFavorite: !isFavorite
      });

      // Manually update any traderPnlData to get immediate UI feedback
      if (traderPnlData) {
        const found = traderPnlData.findIndex(
          (trader: any) => trader.trader === traderId
        );
        if (found >= 0) {
          traderPnlData[found].isFavorite = !isFavorite;
        }
      }
    } catch (error) {
      console.error('Error updating favorite:', error);
    } finally {
      setIsPendingFavorite(false);
    }
  };

  useEffect(() => {
    const fetchBasicData = async () => {
      if (!traderId) return;

      try {
        setLoadingStates((prev) => ({
          ...prev,
          markets: true,
          pnl: true,
          value: true
        }));

        const [
          traderNameResponse,
          pnlResponse,
          valueResponse,
          polymarketUsernameResponse
        ] = await Promise.all([
          fetch('/api/traders-dashboard', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ trader_id: traderId })
          }),
          fetch(`/api/polymarket-pnl?address=${traderId}`),
          fetch(`/api/polymarket-value?address=${traderId}`),
          fetch(`/api/polymarket-username?address=${traderId}`)
        ]);

        const [traderInfoResponse, pnlData, valueData, usernameData] =
          await Promise.all([
            traderNameResponse.json(),
            pnlResponse.json(),
            valueResponse.json(),
            polymarketUsernameResponse.json()
          ]);

        const traderInfo = traderInfoResponse.data?.[0] || {};
        // Use the name from Polymarket API if available, otherwise fall back to the name from traders-dashboard
        setSelectedTraderName(
          usernameData.name || traderInfo.trader_name || traderId
        );
        setDataStates((prev) => ({
          ...prev,
          polymarketPnL: pnlData.amount,
          polymarketValue: valueData.amount
        }));
      } catch (error) {
        console.error('Error fetching basic data:', error);
      } finally {
        setLoadingStates((prev) => ({
          ...prev,
          pnl: false,
          value: false
        }));
      }
    };

    fetchBasicData();
  }, [traderId]);

  useEffect(() => {
    const fetchCurrentTabData = async () => {
      if (!traderId || activeTab !== 'current') return;

      try {
        setLoadingStates((prev) => ({
          ...prev,
          markets: true
        }));

        const positionsResponse = await fetch('/api/traders-positions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ trader_id: traderId })
        });

        const positionsData = await positionsResponse.json();
        setItems(positionsData.data || []);
      } catch (error) {
        console.error('Error fetching current positions:', error);
      } finally {
        setLoadingStates((prev) => ({
          ...prev,
          markets: false
        }));
      }
    };

    fetchCurrentTabData();
  }, [traderId, activeTab]);

  useEffect(() => {
    const fetchHistoricalTabData = async () => {
      if (!traderId || activeTab !== 'historical') return;

      try {
        setLoadingStates((prev) => ({
          ...prev,
          history: true
        }));

        const [historyResponse, positionHistoryResponse] = await Promise.all([
          fetch('/api/traders-pnl-history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              trader_id: traderId,
              event_title: filterStates.historicalEventTitle
            })
          }),
          fetch('/api/traders-positions-history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              trader_id: traderId,
              event_title: filterStates.historicalEventTitle
            })
          })
        ]);

        const [historyData, positionHistoryData] = await Promise.all([
          historyResponse.json(),
          positionHistoryResponse.json()
        ]);

        setDataStates((prev) => ({
          ...prev,
          pnlHistory: historyData.data || [],
          historyItems: positionHistoryData.data || []
        }));
      } catch (error) {
        console.error('Error fetching historical data:', error);
      } finally {
        setLoadingStates((prev) => ({
          ...prev,
          history: false
        }));
      }
    };

    fetchHistoricalTabData();
  }, [traderId, activeTab, filterStates.historicalEventTitle]);

  return (
    <main>
      <div className="flex-grow bg-[#1652f0]">
        <div className="max-w-7xl mx-auto pt-4 pb-6 sm:px-6 lg:px-8">
          <div className="px-4 sm:px-0">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <h1 className="text-4xl sm:text-5xl font-display text-white font-bold tracking-tight">
                    {selectedTraderName}
                  </h1>
                  <button
                    onClick={handleFavoriteClick}
                    disabled={isPendingFavorite}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                  >
                    {isPendingFavorite ? (
                      <Loader2 className="h-6 w-6 animate-spin text-white" />
                    ) : isFavorite ? (
                      <StarIcon className="h-6 w-6 text-yellow-500 fill-yellow-500 drop-shadow-[0_0_4px_rgba(234,179,8,0.5)]" />
                    ) : (
                      <StarIcon className="h-6 w-6 text-white" />
                    )}
                  </button>
                </div>

                <a
                  href={`https://polymarket.com/profile/${traderId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl hover:bg-white/20 transition-colors w-fit border border-white/20"
                >
                  <img
                    src="/polymarket.svg"
                    alt="Polymarket"
                    className="h-5 w-5 drop-shadow-xl"
                  />
                  <span className="text-white text-sm font-medium">
                    View on Polymarket
                  </span>
                </a>
              </div>

              {!loadingStates.markets &&
                !loadingStates.pnl &&
                !loadingStates.value && (
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                    {traderInfo?.rank !== undefined && (
                      <div className="bg-gradient-to-br from-amber-400 to-amber-500 rounded-2xl p-4 shadow-lg border border-amber-400/20">
                        <div className="flex flex-col">
                          <span className="text-white/80 text-sm font-medium mb-1">
                            Rank PnL
                          </span>
                          <span className="text-white text-2xl font-bold">
                            #{traderInfo.rank.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 shadow-lg border border-blue-400/20">
                      <div className="flex flex-col">
                        <span className="text-white/80 text-sm font-medium mb-1">
                          Overall PnL
                        </span>
                        <span className="text-white text-2xl font-bold">
                          $
                          {traderInfo?.overall_gain.toLocaleString(undefined, {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0
                          })}
                        </span>
                        {dataStates.polymarketPnL !== null &&
                          dataStates.polymarketPnL !== 0 && (
                            <span className="text-white/70 text-xs mt-1">
                              {(
                                (traderInfo?.overall_gain /
                                  dataStates.polymarketPnL -
                                  1) *
                                100
                              ).toFixed(1) === '-0.0'
                                ? '0.0'
                                : (
                                    (traderInfo?.overall_gain /
                                      dataStates.polymarketPnL -
                                      1) *
                                    100
                                  ).toFixed(1)}
                              % diff from Polymarket
                            </span>
                          )}
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-4 shadow-lg border border-green-400/20">
                      <div className="flex flex-col">
                        <span className="text-white/80 text-sm font-medium mb-1">
                          Total Gains
                        </span>
                        <span className="text-white text-2xl font-bold">
                          $
                          {Math.round(
                            traderInfo?.win_amount || 0
                          ).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-4 shadow-lg border border-red-400/20">
                      <div className="flex flex-col">
                        <span className="text-white/80 text-sm font-medium mb-1">
                          Total Losses
                        </span>
                        <span className="text-white text-2xl font-bold">
                          $
                          {Math.round(
                            traderInfo?.loss_amount || 0
                          ).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 shadow-lg border border-blue-400/20">
                      <div className="flex flex-col">
                        <span className="text-white/80 text-sm font-medium mb-1">
                          Win Rate
                        </span>
                        <span className="text-white text-2xl font-bold">
                          {((traderInfo?.win_rate || 0) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 shadow-lg border border-blue-400/20">
                      <div className="flex flex-col">
                        <span className="text-white/80 text-sm font-medium mb-1">
                          Current Value
                        </span>
                        <span className="text-white text-2xl font-bold">
                          $
                          {Math.round(
                            traderInfo?.total_current_value || 0
                          ).toLocaleString()}
                        </span>
                        {dataStates.polymarketValue !== null &&
                          dataStates.polymarketValue !== 0 && (
                            <span className="text-white/70 text-xs mt-1">
                              {(
                                (traderInfo?.total_current_value /
                                  dataStates.polymarketValue -
                                  1) *
                                100
                              ).toFixed(1) === '-0.0'
                                ? '0.0'
                                : (
                                    (traderInfo?.total_current_value /
                                      dataStates.polymarketValue -
                                      1) *
                                    100
                                  ).toFixed(1)}
                              % diff from Polymarket
                            </span>
                          )}
                      </div>
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <Tabs
              defaultValue="current"
              className="w-full"
              onValueChange={(value) => setActiveTab(value)}
            >
              <div className="flex justify-start mb-6">
                <TabsList className="relative bg-white border border-gray-200">
                  <TabsTrigger value="current">Positions</TabsTrigger>
                  <TabsTrigger value="historical">Historical PnL</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="current">
                {/* Pie Charts */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                  {loadingStates.markets ? (
                    <>
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
                      </div>
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
                      </div>
                    </>
                  ) : (
                    <>
                      <PieChartCard
                        title="Current Value by Position"
                        icon={DollarSign}
                        pieChartData={currentValuePieChartData}
                        pieChartConfig={pieChartConfigGains}
                        isLoss={false}
                      />
                      <PieChartCard
                        title="Current Shares by Position"
                        icon={CalculatorIcon}
                        pieChartData={currentSharesPieChartData}
                        pieChartConfig={pieChartConfigShares}
                        isLoss={false}
                      />
                    </>
                  )}
                </div>

                {/* Bar Charts - Positions */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                  {loadingStates.markets ? (
                    <>
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
                      </div>
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
                      </div>
                    </>
                  ) : (
                    <>
                      <BarChartCard
                        title="Top 10 Wins"
                        subtitle={
                          <div className="text-sm text-gray-600">
                            <div>Largest net gains by market</div>
                          </div>
                        }
                        data={totalGainsBarChartData}
                        isLoss={false}
                        selectedTraderName={selectedTraderName}
                        barColor="#22c55e"
                      />
                      <BarChartCard
                        title="Top 10 Losses"
                        subtitle={
                          <div className="text-sm text-gray-600">
                            <div>Largest net losses by market</div>
                          </div>
                        }
                        data={totalLossesBarChartData}
                        isLoss={true}
                        selectedTraderName={selectedTraderName}
                        barColor="#ef4444"
                      />
                    </>
                  )}
                </div>

                {/* Bar Charts - Categories */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                  {loadingStates.markets ? (
                    <>
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
                      </div>
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
                      </div>
                    </>
                  ) : (
                    <>
                      <BarChartCard
                        title="Top Winning Categories"
                        subtitle={
                          <div className="text-sm text-gray-600">
                            <div>Largest net gains by market category</div>
                          </div>
                        }
                        data={winningTagsData}
                        isLoss={false}
                        selectedTraderName={selectedTraderName}
                        isCategory={true}
                      />
                      <BarChartCard
                        title="Top Losing Categories"
                        subtitle={
                          <div className="text-sm text-gray-600">
                            <div>Largest net losses by market category</div>
                          </div>
                        }
                        data={losingTagsData}
                        isLoss={true}
                        selectedTraderName={selectedTraderName}
                        isCategory={true}
                      />
                    </>
                  )}
                </div>

                {/* Current Positions Data Table */}
                <div>
                  <h2 className="text-gray-900 text-2xl font-semibold mb-4">
                    Positions
                  </h2>
                  {/* Filters Row */}
                  <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mb-6">
                    <div>
                      <EventTitleFilter
                        eventTitles={getUniqueEventTitles}
                        selectedEventTitles={filterStates.eventTitles}
                        onSelect={handleEventTitleSelect}
                      />
                    </div>
                    <div>
                      <QuestionFilter
                        questions={getUniqueQuestions}
                        selectedQuestions={filterStates.questions}
                        onSelect={handleQuestionSelect}
                      />
                    </div>
                    <div>
                      <TagFilter
                        tags={getUniqueTags}
                        selectedTags={filterStates.tags}
                        onSelect={handleTagSelect}
                      />
                    </div>
                  </div>
                  <div>
                    {loadingStates.markets ? (
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
                      </div>
                    ) : (
                      <DataTable
                        columns={DetailColumns}
                        data={filteredItems}
                        sorting={tradersSorting}
                        onSortingChange={setTradersSorting}
                      />
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="historical">
                {/* Filters */}
                <div className="grid gap-4 grid-cols-1 md:grid-cols-2 mb-6">
                  <div>
                    <h2 className="text-gray-900 text-lg font-semibold mb-2">
                      Date Range
                    </h2>
                    <DateRangeFilter
                      startDate={filterStates.startDate}
                      endDate={filterStates.endDate}
                      onSelect={(start, end) => {
                        setFilterStates({
                          ...filterStates,
                          startDate: start,
                          endDate: end
                        });
                      }}
                    />
                  </div>
                  <div>
                    <h2 className="text-gray-900 text-lg font-semibold mb-2">
                      Event
                    </h2>
                    <EventTitleFilter
                      eventTitles={getUniqueEventTitles}
                      selectedEventTitles={
                        filterStates.historicalEventTitle
                          ? [filterStates.historicalEventTitle]
                          : []
                      }
                      onSelect={(titles) =>
                        setFilterStates({
                          ...filterStates,
                          historicalEventTitle: titles[0] || null
                        })
                      }
                    />
                  </div>
                </div>

                {/* PnL History Chart */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                  <div className="col-span-2 mb-6">
                    {loadingStates.history ? (
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0] mr-2" />
                        <span className="text-gray-500 text-sm italic">
                          Give me 5 seconds
                        </span>
                      </div>
                    ) : (
                      <LineChartCard
                        title="Historical PnL"
                        subtitle="Estimated profit and loss by day over time"
                        data={filteredPnlHistory}
                        selectedTraderName={selectedTraderName}
                      />
                    )}
                  </div>
                </div>

                {/* Position History Table */}
                <div className="mt-2">
                  <h2 className="text-gray-900 text-2xl font-semibold mb-4">
                    Position History
                  </h2>
                  <div>
                    {loadingStates.history ? (
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
                      </div>
                    ) : (
                      <DataTable
                        columns={HistoryColumns}
                        data={filteredHistoryItems}
                        sorting={historySorting}
                        onSortingChange={setHistorySorting}
                      />
                    )}
                  </div>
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
};

const useFilteredItems = (
  items: Item[] | undefined,
  selectedQuestions: string[],
  selectedEventTitles: string[],
  selectedTags: string[]
) => {
  return useMemo(() => {
    if (!items) return [];
    return items.filter((item) => {
      const questionMatch =
        selectedQuestions.length === 0 ||
        selectedQuestions.includes(item.question);
      const eventTitleMatch =
        selectedEventTitles.length === 0 ||
        selectedEventTitles.includes(item.event_title);
      const tagMatch =
        selectedTags.length === 0 ||
        selectedTags.some((tag) =>
          item.tags
            ?.split(';')
            .map((t) => t.trim())
            .includes(tag)
        );
      return questionMatch && eventTitleMatch && tagMatch;
    });
  }, [items, selectedQuestions, selectedEventTitles, selectedTags]);
};

const useTotalGainsLossesBarChartData = (
  items: Item[],
  selectedQuestions: string[],
  selectedEventTitles: string[],
  selectedTags: string[]
) => {
  const filteredItems = useFilteredItems(
    items,
    selectedQuestions,
    selectedEventTitles,
    selectedTags
  );

  return useCallback(() => {
    const netByEventTitle = filteredItems.reduce(
      (
        acc: Record<
          string,
          { value: number; event_title: string; event_id: string }
        >,
        item: Item
      ) => {
        if (item.event_title && item.event_title !== 'Unknown Event') {
          if (!acc[item.event_title]) {
            acc[item.event_title] = {
              value: 0,
              event_title: item.event_title,
              event_id: item.event_id
            };
          }
          acc[item.event_title].value +=
            Number(item.realized_gain_usd) + Number(item.unrealized_gain_usd);
        }
        return acc;
      },
      {} as Record<
        string,
        { value: number; event_title: string; event_id: string }
      >
    );

    const sortedData = Object.entries(netByEventTitle).sort(
      (a, b) => Math.abs(b[1].value) - Math.abs(a[1].value)
    );

    const gains = sortedData
      .filter(([_, { value }]) => value > 0)
      .slice(0, 10)
      .map(([event_title, { value, event_id }]) => ({
        event_title,
        value: Number(value.toFixed(2)),
        event_id
      }));

    const losses = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 10)
      .map(([event_title, { value, event_id }]) => ({
        event_title,
        value: Number(Math.abs(value).toFixed(2)),
        event_id
      }));

    return { gains, losses };
  }, [filteredItems]);
};

const usePieData = (
  filteredItems: Item[],
  valueType: keyof Item,
  isLoss: boolean = false
) => {
  return useCallback(() => {
    const valuesByQuestion = filteredItems.reduce(
      (acc: Record<string, number>, item: Item) => {
        if (!acc[item.question]) {
          acc[item.question] = 0;
        }
        const value = Number(item[valueType] || 0);
        acc[item.question] += Math.abs(value);
        return acc;
      },
      {} as Record<string, number>
    );

    return Object.entries(valuesByQuestion)
      .filter(([_, value]) => value > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([question, value], index) => ({
        question,
        value,
        fill: `hsl(var(--chart-${isLoss ? 'loss' : 'gain'}-${(index % 5) + 1}))`
      }));
  }, [filteredItems, valueType, isLoss]);
};

export default Detail;
