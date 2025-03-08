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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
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

    filteredItems.forEach((item) => {
      const totalGain = Number(item.overall_gain_usd || 0);
      if ((isWinning && totalGain > 0) || (!isWinning && totalGain < 0)) {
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
              (tagValueMap.get(relevantTag) || 0) + Math.abs(totalGain)
            );
          }
        } else {
          // When no tags selected, aggregate gains/losses for all tags
          tags.forEach((tag) => {
            if (tag && tag !== 'All') {
              tagValueMap.set(
                tag,
                (tagValueMap.get(tag) || 0) + Math.abs(totalGain)
              );
            }
          });
        }
      }
    });

    return Array.from(tagValueMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([event_title, value]) => ({
        event_title,
        value: Number(value.toFixed(2)),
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

const useTotalGainsLosses = (filteredItems: Item[]) => {
  return useMemo(() => {
    const totalGains = filteredItems.reduce((sum, item) => {
      const gain = Number(item.overall_gain_usd || 0);
      return gain > 0 ? sum + gain : sum;
    }, 0);

    const totalLosses = filteredItems.reduce((sum, item) => {
      const gain = Number(item.overall_gain_usd || 0);
      return gain < 0 ? sum + Math.abs(gain) : sum;
    }, 0);

    return { totalGains, totalLosses };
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
      'inline-flex h-12 md:h-14 items-center justify-center p-0.5 bg-white border border-gray-200 shadow-sm w-[95%] md:w-auto overflow-x-auto md:overflow-x-visible',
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
      'inline-flex items-center justify-center whitespace-nowrap px-3 md:px-8 py-2 md:py-3 text-sm md:text-lg font-medium text-gray-600 ring-offset-background transition-all',
      'hover:text-[#1652f0] hover:bg-gray-50',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1652f0] focus-visible:ring-offset-2',
      'disabled:pointer-events-none disabled:opacity-50',
      'data-[state=active]:bg-[#1652f0]/5 data-[state=active]:text-[#1652f0]',
      'flex-shrink-0',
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
  const { updateFavorite, isUpdatingFavorite, traderPnlQuery } = usePolymarketData();
  const { data: traderPnlData } = traderPnlQuery('', { id: 'overall_gain', desc: true });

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
  const [traderRank, setTraderRank] = useState<number | null>(null);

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

  const totalRealizedGains = useTotalGains(filteredItems, 'realized_gain_usd');
  const totalUnrealizedGains = useTotalGains(
    filteredItems,
    'unrealized_gain_usd'
  );

  const totalGains = totalRealizedGains + totalUnrealizedGains;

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

  const { totalGains: allPositionsGains, totalLosses: allPositionsLosses } =
    useTotalGainsLosses(filteredItems);

  const isFavorite = React.useMemo(() => {
    return traderPnlData?.some((trader: any) => trader.trader === traderId && trader.isFavorite);
  }, [traderPnlData, traderId]);

  const handleFavoriteClick = async () => {
    if (!authenticated) {
      setShowDialog(true);
      return;
    }

    try {
      await updateFavorite({
        traderId: traderId,
        isFavorite: !isFavorite
      });
    } catch (error) {
      console.error('Error updating favorite:', error);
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

        const [traderNameResponse, pnlResponse, valueResponse] =
          await Promise.all([
            fetch('/api/traders-dashboard', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ trader_id: traderId })
            }),
            fetch(`/api/polymarket-pnl?address=${traderId}`),
            fetch(`/api/polymarket-value?address=${traderId}`)
          ]);

        const [traderInfoResponse, pnlData, valueData] = await Promise.all([
          traderNameResponse.json(),
          pnlResponse.json(),
          valueResponse.json()
        ]);

        const traderInfo = traderInfoResponse.data?.[0] || {};
        setSelectedTraderName(traderInfo.trader_name || traderId);
        setTraderRank(traderInfo.rank || null);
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
        <div className="max-w-7xl mx-auto pt-2 sm:px-6 lg:px-8">
          <div className="px-4 pb-4 sm:px-0">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <h1 className="text-5xl font-display text-white my-0 py-0 pt-2">
                    {selectedTraderName}
                  </h1>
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

                <a
                  href={`https://polymarket.com/profile/${traderId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 border border-white/20 px-2 py-1 rounded-lg hover:bg-white/20 transition-colors w-fit"
                >
                  <img
                    src="/polymarket.svg"
                    alt="Polymarket"
                    className="h-5 w-5 drop-shadow-xl"
                  />
                  <span className="text-white text-xs">View on Polymarket</span>
                </a>
              </div>

              {!loadingStates.markets &&
                !loadingStates.pnl &&
                !loadingStates.value && (
                  <div className="flex flex-wrap gap-3 items-start">
                    {traderRank !== null && (
                      <div className="bg-amber-500 px-3 py-1 rounded-full border border-amber-400 shadow-sm">
                        <span className="text-white text-sm font-medium">
                          <b>Rank:</b> #{traderRank.toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="flex flex-col items-start">
                      <div
                        className={`${totalGains > 0 ? 'bg-green-500/90' : totalGains < 0 ? 'bg-red-500/90' : 'bg-white/10'} px-3 py-1 rounded-full min-w-[100px]`}
                      >
                        <span className="text-white/90 text-sm">
                          <b>Overall PnL:</b> $
                          {totalGains.toLocaleString(undefined, {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0
                          })}
                        </span>
                      </div>
                      {dataStates.polymarketPnL !== null &&
                        dataStates.polymarketPnL !== 0 && (
                          <span className="text-white/70 text-xs italic mt-1 ml-1">
                            (
                            {(
                              (totalGains / dataStates.polymarketPnL - 1) *
                              100
                            ).toFixed(1) === '-0.0'
                              ? '0.0'
                              : (
                                  (totalGains / dataStates.polymarketPnL - 1) *
                                  100
                                ).toFixed(1)}
                            % diff from Polymarket)
                          </span>
                        )}
                    </div>
                    <div className="flex flex-col items-start">
                      <div className="bg-green-500/90 px-3 py-1 rounded-full min-w-[100px]">
                        <span className="text-white/90 text-sm">
                          <b>Total Gains:</b> $
                          {Math.round(allPositionsGains).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-start">
                      <div className="bg-red-500/90 px-3 py-1 rounded-full min-w-[100px]">
                        <span className="text-white/90 text-sm">
                          <b>Total Losses:</b> $
                          {Math.round(allPositionsLosses).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-start">
                      <div className="bg-white/10 px-3 py-1 rounded-full min-w-[100px]">
                        <span className="text-white/90 text-sm">
                          <b>Current Value:</b> $
                          {Math.round(
                            filteredItems.reduce((sum, item) => {
                              const value = parseFloat(
                                (item.current_value ?? 0).toString()
                              );
                              return sum + (isNaN(value) ? 0 : value);
                            }, 0)
                          ).toLocaleString()}
                        </span>
                      </div>
                      {dataStates.polymarketValue !== null &&
                        dataStates.polymarketValue !== 0 && (
                          <span className="text-white/70 text-xs italic mt-1 ml-1">
                            (
                            {(
                              (filteredItems.reduce(
                                (sum, item) =>
                                  sum +
                                  (parseFloat(
                                    (item.current_value ?? 0).toString()
                                  ) || 0),
                                0
                              ) /
                                dataStates.polymarketValue -
                                1) *
                              100
                            ).toFixed(1) === '-0.0'
                              ? '0.0'
                              : (
                                  (filteredItems.reduce(
                                    (sum, item) =>
                                      sum +
                                      (parseFloat(
                                        (item.current_value ?? 0).toString()
                                      ) || 0),
                                    0
                                  ) /
                                    dataStates.polymarketValue -
                                    1) *
                                  100
                                ).toFixed(1)}
                            % diff from Polymarket)
                          </span>
                        )}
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
              <div className="flex justify-center mb-6">
                <TabsList className="relative bg-white border border-gray-200">
                  <TabsTrigger value="current">Current Positions</TabsTrigger>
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
                            <div>
                              Largest total realized and unrealized gains by
                              market
                            </div>
                            <div className="mt-1 font-medium">
                              Total Gains: $
                              {Math.round(allPositionsGains).toLocaleString()}
                            </div>
                          </div>
                        }
                        data={totalGainsBarChartData}
                        isLoss={false}
                        selectedTraderName={selectedTraderName}
                      />
                      <BarChartCard
                        title="Top 10 Losses"
                        subtitle={
                          <div className="text-sm text-gray-600">
                            <div>
                              Largest total realized and unrealized losses by
                              market
                            </div>
                            <div className="mt-1 font-medium">
                              Total Losses: $
                              {Math.round(allPositionsLosses).toLocaleString()}
                            </div>
                          </div>
                        }
                        data={totalLossesBarChartData}
                        isLoss={true}
                        selectedTraderName={selectedTraderName}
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
                            <div>Largest total gains by market category</div>
                            <div className="mt-1 font-medium">
                              Total Gains: $
                              {Math.round(allPositionsGains).toLocaleString()}
                            </div>
                          </div>
                        }
                        data={winningTagsData}
                        isLoss={false}
                        selectedTraderName={selectedTraderName}
                      />
                      <BarChartCard
                        title="Top Losing Categories"
                        subtitle={
                          <div className="text-sm text-gray-600">
                            <div>Largest total losses by market category</div>
                            <div className="mt-1 font-medium">
                              Total Losses: $
                              {Math.round(allPositionsLosses).toLocaleString()}
                            </div>
                          </div>
                        }
                        data={losingTagsData}
                        isLoss={true}
                        selectedTraderName={selectedTraderName}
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
                        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
                        <span className="text-gray-500 text-sm italic ml-1">
                          Calculating Historical PnL...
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
                <div className="mt-8">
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

const useTotalGains = (filteredItems: Item[], gainType: keyof Item) => {
  return useMemo(() => {
    return filteredItems.reduce(
      (acc: number, item: Item) => acc + Number(item[gainType] || 0),
      0
    );
  }, [filteredItems, gainType]);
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
