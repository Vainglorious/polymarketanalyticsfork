'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import {
  Loader2,
  DollarSign,
  StarIcon,
  TrophyIcon,
  TrendingUp,
  TrendingDown,
  List,
  Filter,
  FilterX,
  X,
  Search,
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3
} from 'lucide-react';

import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '@/components/ui/accordion';
import RangeFilter from '@/components/ui/Filters/RangeFilter';
import { SortingState } from '@tanstack/react-table';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/utils';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DetailColumns } from './DetailColumns';
import EventTitleFilter from '@/components/ui/Filters/EventTitleFilter';
import QuestionFilter from '@/components/ui/Filters/QuestionFilter';
import TagFilter from '@/components/ui/Filters/TagFilter';
import DateRangeFilter from '@/components/ui/Filters/DateRangeFilter';
import { LineChartCard } from '@/components/ui/Charts/LineChartCard';
import { Item, PnLDataPoint } from '@/utils/types';
import { HistoryColumns } from './HistoryColumns';
import type { HistoryItem } from './HistoryColumns';
import { useWallet } from '@/lib/useWallet';
import { usePolymarketData } from '@/context/DataContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CategoryPerformanceColumns } from './TagPerformanceColumns';
import {
  CryptoBalancesColumns,
  DuneBalanceItem
} from './CryptoBalancesColumns';
import { TradesColumns } from '@/components/ui/Activity/TradesColumns';
import {
  TransfersColumns,
  Transfer
} from '@/components/ui/Activity/TransfersColumns';
import MetricCard from '@/components/ui/MetricCard';
import { track } from '@vercel/analytics';

// Define the structure for the full Dune response
interface DuneBalancesResponse {
  request_time: string;
  response_time: string;
  wallet_address: string;
  balances: DuneBalanceItem[];
}

interface TraderHeaderInfo {
  trader_name: string;
  rank?: number;
  overall_gain?: number;
  win_amount?: number;
  loss_amount?: number;
  win_rate?: number;
  total_current_value?: number;
  tags?: string;
}

interface Props {
  traderId: string;
  traderName: string;
}

interface RankedWinLossItem {
  rank: number;
  event_title: string;
  event_id: string;
  value: number;
  market_icon?: string;
  isLoss: boolean;
}

const useTagRankedData = (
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
      .slice(0, 100)
      .map(([tag_name, value], index) => ({
        rank: index + 1,
        event_title: tag_name,
        event_id: `tags/${encodeURIComponent(tag_name)}`,
        value: Number(Math.abs(value).toFixed(2)),
        isLoss: !isWinning
      }));
  }, [filteredItems, isWinning, selectedTags]);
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

// PositionsOverview component with tabs for Current Value and Shares
const PositionsOverview = ({
  currentValueRankedData,
  currentSharesRankedData,
  isLoading
}: {
  currentValueRankedData: any[];
  currentSharesRankedData: any[];
  isLoading: boolean;
}) => {
  const [activeTab, setActiveTab] = useState<'value' | 'shares'>('value');

  if (isLoading) {
    return (
      <div className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full rounded-xl">
        <div className="p-3 border-b border-gray-200 bg-[#191919] rounded-t-xl">
          <h3 className="text-lg text-white font-semibold">
            Current Positions
          </h3>
          <p className="text-xs text-white/70 mt-0.5">
            Loading position data...
          </p>
        </div>
        <div className="p-2 flex justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full rounded-xl">
      <div className="p-3 border-b border-gray-200 bg-[#191919] rounded-t-xl">
        <h3 className="text-lg text-white font-semibold">Current Positions</h3>
        <p className="text-xs text-white/70 mt-0.5">
          Largest positions by value and shares
        </p>
      </div>
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('value')}
          className={`flex-1 px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors
            ${
              activeTab === 'value'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-[#191919]'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <DollarSign
            className={`h-3.5 w-3.5 ${activeTab === 'value' ? 'text-[#191919]' : 'text-gray-600'}`}
          />
          Current Value
        </button>
        <button
          onClick={() => setActiveTab('shares')}
          className={`flex-1 px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors
            ${
              activeTab === 'shares'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-[#191919]'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <BarChart3
            className={`h-3.5 w-3.5 ${activeTab === 'shares' ? 'text-[#191919]' : 'text-gray-600'}`}
          />
          Current Shares
        </button>
      </div>
      <div className="h-[calc(100%-95px)] overflow-hidden p-2">
        <div className="h-full">
          {activeTab === 'value' && (
            <>
              {currentValueRankedData.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                  No active positions
                </div>
              ) : (
                <div className="space-y-1 max-h-[400px] overflow-y-auto">
                  {currentValueRankedData.map((item) => {
                    const totalValue = currentValueRankedData.reduce(
                      (sum, d) => sum + d.value,
                      0
                    );
                    const maxValue = Math.max(
                      ...currentValueRankedData.map((d) => d.value)
                    );
                    const percentage = (item.value / maxValue) * 100;
                    const portfolioPercentage = (item.value / totalValue) * 100;

                    return (
                      <div
                        key={`${item.rank}-${item.event_title}`}
                        className="flex items-center gap-2 p-1.5 hover:bg-gray-50 rounded-md transition-colors"
                      >
                        <div className="flex-shrink-0 w-6 text-center">
                          <span className="text-xs font-medium text-gray-500">
                            #{item.rank}
                          </span>
                        </div>
                        <div className="flex-shrink-0">
                          {item.market_icon ? (
                            <img
                              src={item.market_icon}
                              alt={item.event_title}
                              className="w-6 h-6 rounded-full border border-gray-200"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                              <span className="text-[10px] text-gray-500">
                                📊
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-0.5">
                            <div className="min-w-0 flex-1 mr-2">
                              <a
                                href={`/markets/${item.event_id}`}
                                className="text-xs font-medium text-gray-900 hover:text-gray-700 underline truncate block"
                                title={item.event_title}
                              >
                                {item.event_title}
                              </a>
                              {item.actual_question && (
                                <p
                                  className="text-[10px] text-gray-600 truncate"
                                  title={item.actual_question}
                                >
                                  {item.actual_question}
                                </p>
                              )}
                            </div>
                            <div className="text-right flex-shrink-0 flex flex-col justify-start">
                              <span className="text-xs font-semibold text-gray-900 block">
                                $
                                {item.value.toLocaleString(undefined, {
                                  minimumFractionDigits: 0,
                                  maximumFractionDigits: 0
                                })}
                              </span>
                              <span className="text-[10px] text-gray-500">
                                {portfolioPercentage.toFixed(1)}% of Portfolio
                              </span>
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full transition-all duration-300"
                              style={{
                                width: `${percentage}%`,
                                backgroundColor: '#676767'
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
          {activeTab === 'shares' && (
            <>
              {currentSharesRankedData.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                  No active positions
                </div>
              ) : (
                <div className="space-y-1 max-h-[400px] overflow-y-auto">
                  {currentSharesRankedData.map((item) => {
                    const totalShares = currentSharesRankedData.reduce(
                      (sum, d) => sum + d.value,
                      0
                    );
                    const maxValue = Math.max(
                      ...currentSharesRankedData.map((d) => d.value)
                    );
                    const percentage = (item.value / maxValue) * 100;
                    const portfolioPercentage =
                      (item.value / totalShares) * 100;

                    return (
                      <div
                        key={`${item.rank}-${item.event_title}`}
                        className="flex items-center gap-2 p-1.5 hover:bg-gray-50 rounded-md transition-colors"
                      >
                        <div className="flex-shrink-0 w-6 text-center">
                          <span className="text-xs font-medium text-gray-500">
                            #{item.rank}
                          </span>
                        </div>
                        <div className="flex-shrink-0">
                          {item.market_icon ? (
                            <img
                              src={item.market_icon}
                              alt={item.event_title}
                              className="w-6 h-6 rounded-full border border-gray-200"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                              <span className="text-[10px] text-gray-500">
                                📊
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-0.5">
                            <div className="min-w-0 flex-1 mr-2">
                              <a
                                href={`/markets/${item.event_id}`}
                                className="text-xs font-medium text-gray-900 hover:text-gray-700 underline truncate block"
                                title={item.event_title}
                              >
                                {item.event_title}
                              </a>
                              {item.actual_question && (
                                <p
                                  className="text-[10px] text-gray-600 truncate"
                                  title={item.actual_question}
                                >
                                  {item.actual_question}
                                </p>
                              )}
                            </div>
                            <div className="text-right flex-shrink-0 flex flex-col justify-start">
                              <span className="text-xs font-semibold text-gray-900 block">
                                {item.value.toLocaleString(undefined, {
                                  minimumFractionDigits: 0,
                                  maximumFractionDigits: 0
                                })}
                              </span>
                              <span className="text-[10px] text-gray-500">
                                {portfolioPercentage.toFixed(1)}% of Portfolio
                              </span>
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full transition-all duration-300"
                              style={{
                                width: `${percentage}%`,
                                backgroundColor: '#676767'
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// WinsLossesOverview component with tabs for Wins and Losses
const WinsLossesOverview = ({
  totalGainsRankedData,
  totalLossesRankedData,
  isLoading
}: {
  totalGainsRankedData: RankedWinLossItem[];
  totalLossesRankedData: RankedWinLossItem[];
  isLoading: boolean;
}) => {
  const [activeTab, setActiveTab] = useState<'wins' | 'losses'>('wins');

  if (isLoading) {
    return (
      <div className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full rounded-xl">
        <div className="p-3 border-b border-gray-200 bg-[#191919] rounded-t-xl">
          <h3 className="text-lg text-white font-semibold">
            Market Performance
          </h3>
          <p className="text-xs text-white/70 mt-0.5">
            Loading performance data...
          </p>
        </div>
        <div className="p-2 flex justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
        </div>
      </div>
    );
  }

  const maxWinsValue = Math.max(
    ...totalGainsRankedData.map((item) => Math.abs(item.value))
  );
  const maxLossesValue = Math.max(
    ...totalLossesRankedData.map((item) => Math.abs(item.value))
  );

  return (
    <div className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full rounded-xl">
      <div className="p-3 border-b border-gray-200 bg-[#191919] rounded-t-xl">
        <h3 className="text-lg text-white font-semibold">Market Performance</h3>
        <p className="text-xs text-white/70 mt-0.5">
          Biggest wins and losses by market
        </p>
      </div>
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('wins')}
          className={`flex-1 px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors
            ${
              activeTab === 'wins'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-green-500'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <TrendingUp
            className={`h-3.5 w-3.5 ${activeTab === 'wins' ? 'text-green-600' : 'text-gray-600'}`}
          />
          Biggest Wins
        </button>
        <button
          onClick={() => setActiveTab('losses')}
          className={`flex-1 px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors
            ${
              activeTab === 'losses'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-red-500'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <TrendingDown
            className={`h-3.5 w-3.5 ${activeTab === 'losses' ? 'text-red-600' : 'text-gray-600'}`}
          />
          Biggest Losses
        </button>
      </div>
      <div className="h-[calc(100%-95px)] overflow-hidden p-2">
        <div className="space-y-1 max-h-[400px] overflow-y-auto">
          {activeTab === 'wins' &&
            totalGainsRankedData.map((item) => {
              const percentage = (Math.abs(item.value) / maxWinsValue) * 100;

              return (
                <div
                  key={item.event_id}
                  className="flex items-center gap-2 p-1.5 hover:bg-gray-50 rounded-md transition-colors"
                >
                  <div className="flex-shrink-0 w-6 text-center">
                    <span className="text-xs font-medium text-gray-500">
                      #{item.rank}
                    </span>
                  </div>
                  <div className="flex-shrink-0">
                    {item.market_icon ? (
                      <img
                        src={item.market_icon}
                        alt={item.event_title}
                        className="w-6 h-6 rounded-full border border-gray-200"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-[10px] text-gray-500">📊</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <a
                        href={`/markets/${item.event_id}`}
                        className="text-xs font-medium text-gray-900 hover:text-gray-700 underline truncate"
                        title={item.event_title}
                      >
                        {item.event_title}
                      </a>
                      <span className="text-xs font-semibold ml-2 flex-shrink-0 text-green-600">
                        +$
                        {Math.abs(item.value).toLocaleString(undefined, {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 0
                        })}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full transition-all duration-300 bg-green-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          {activeTab === 'losses' &&
            totalLossesRankedData.map((item) => {
              const percentage = (Math.abs(item.value) / maxLossesValue) * 100;

              return (
                <div
                  key={item.event_id}
                  className="flex items-center gap-2 p-1.5 hover:bg-gray-50 rounded-md transition-colors"
                >
                  <div className="flex-shrink-0 w-6 text-center">
                    <span className="text-xs font-medium text-gray-500">
                      #{item.rank}
                    </span>
                  </div>
                  <div className="flex-shrink-0">
                    {item.market_icon ? (
                      <img
                        src={item.market_icon}
                        alt={item.event_title}
                        className="w-6 h-6 rounded-full border border-gray-200"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-[10px] text-gray-500">📊</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <a
                        href={`/markets/${item.event_id}`}
                        className="text-xs font-medium text-gray-900 hover:text-gray-700 underline truncate"
                        title={item.event_title}
                      >
                        {item.event_title}
                      </a>
                      <span className="text-xs font-semibold ml-2 flex-shrink-0 text-red-600">
                        -$
                        {Math.abs(item.value).toLocaleString(undefined, {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 0
                        })}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full transition-all duration-300 bg-red-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

// CategoriesOverview component with tabs for Best and Worst categories
const CategoriesOverview = ({
  winningTagsRankedData,
  losingTagsRankedData,
  isLoading
}: {
  winningTagsRankedData: RankedWinLossItem[];
  losingTagsRankedData: RankedWinLossItem[];
  isLoading: boolean;
}) => {
  const [activeTab, setActiveTab] = useState<'best' | 'worst'>('best');

  if (isLoading) {
    return (
      <div className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full rounded-xl">
        <div className="p-3 border-b border-gray-200 bg-[#191919] rounded-t-xl">
          <h3 className="text-lg text-white font-semibold">
            Category Performance
          </h3>
          <p className="text-xs text-white/70 mt-0.5">
            Loading category data...
          </p>
        </div>
        <div className="p-2 flex justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
        </div>
      </div>
    );
  }

  const maxWinsValue = Math.max(
    ...winningTagsRankedData.map((item) => Math.abs(item.value))
  );
  const maxLossesValue = Math.max(
    ...losingTagsRankedData.map((item) => Math.abs(item.value))
  );

  return (
    <div className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full rounded-xl">
      <div className="p-3 border-b border-gray-200 bg-[#191919] rounded-t-xl">
        <h3 className="text-lg text-white font-semibold">
          Category Performance
        </h3>
        <p className="text-xs text-white/70 mt-0.5">
          Performance by market categories
        </p>
      </div>
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('best')}
          className={`flex-1 px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors
            ${
              activeTab === 'best'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-green-500'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <TrendingUp
            className={`h-3.5 w-3.5 ${activeTab === 'best' ? 'text-green-600' : 'text-gray-600'}`}
          />
          Best Categories
        </button>
        <button
          onClick={() => setActiveTab('worst')}
          className={`flex-1 px-3 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors
            ${
              activeTab === 'worst'
                ? 'bg-gray-50 text-gray-900 border-b-2 border-red-500'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
        >
          <TrendingDown
            className={`h-3.5 w-3.5 ${activeTab === 'worst' ? 'text-red-600' : 'text-gray-600'}`}
          />
          Worst Categories
        </button>
      </div>
      <div className="h-[calc(100%-95px)] overflow-hidden p-2">
        <div className="space-y-1 max-h-[400px] overflow-y-auto">
          {activeTab === 'best' &&
            winningTagsRankedData.map((item) => {
              const percentage = (Math.abs(item.value) / maxWinsValue) * 100;

              return (
                <div
                  key={item.event_id}
                  className="flex items-center gap-2 p-1.5 hover:bg-gray-50 rounded-md transition-colors"
                >
                  <div className="flex-shrink-0 w-6 text-center">
                    <span className="text-xs font-medium text-gray-500">
                      #{item.rank}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <a
                        href={`/${item.event_id}`}
                        className="text-xs font-medium text-gray-900 hover:text-gray-700 underline truncate"
                        title={item.event_title}
                      >
                        {item.event_title}
                      </a>
                      <span className="text-xs font-semibold ml-2 flex-shrink-0 text-green-600">
                        +$
                        {Math.abs(item.value).toLocaleString(undefined, {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 0
                        })}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full transition-all duration-300 bg-green-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          {activeTab === 'worst' &&
            losingTagsRankedData.map((item) => {
              const percentage = (Math.abs(item.value) / maxLossesValue) * 100;

              return (
                <div
                  key={item.event_id}
                  className="flex items-center gap-2 p-1.5 hover:bg-gray-50 rounded-md transition-colors"
                >
                  <div className="flex-shrink-0 w-6 text-center">
                    <span className="text-xs font-medium text-gray-500">
                      #{item.rank}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <a
                        href={`/${item.event_id}`}
                        className="text-xs font-medium text-gray-900 hover:text-gray-700 underline truncate"
                        title={item.event_title}
                      >
                        {item.event_title}
                      </a>
                      <span className="text-xs font-semibold ml-2 flex-shrink-0 text-red-600">
                        -$
                        {Math.abs(item.value).toLocaleString(undefined, {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 0
                        })}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full transition-all duration-300 bg-red-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

// Define valid tabs for type safety and validation
const VALID_TRADER_TABS = [
  'overview',
  'positions',
  'historical',
  'categories',
  'trades',
  'crypto',
  'transfers'
];

const Detail = ({ traderId, traderName }: Props) => {
  const searchParams = useSearchParams();
  const router = useRouter(); // Get router instance
  const pathname = usePathname(); // Get current pathname

  // Function to get tab from hash or default
  const getTabFromHash = () => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.substring(1);
      if (VALID_TRADER_TABS.includes(hash)) {
        return hash;
      }
    }
    return 'overview'; // Default tab
  };

  // Initialize with default, then update on client mount
  const [activeTab, setActiveTab] = useState<string>('overview');

  // Effect to set initial tab based on hash AFTER mount
  useEffect(() => {
    const hash = window.location.hash.substring(1);
    if (VALID_TRADER_TABS.includes(hash)) {
      setActiveTab(hash);
    }
    // We only want this to run once on mount based on the initial hash
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array ensures it runs only once on mount

  // Handler to update state and URL hash
  const handleTabChange = (value: string) => {
    if (VALID_TRADER_TABS.includes(value)) {
      setActiveTab(value);
      router.push(`${pathname}#${value}`, { scroll: false });
    }
  };

  const { authenticated, login } = useWallet();
  const [showDialog, setShowDialog] = React.useState(false);
  const { updateFavorite, traderPnlQuery } = usePolymarketData();
  // Pass the traderId as search parameter to ensure this trader is included in results
  const { data: traderPnlData } = traderPnlQuery(traderId);
  const [isPendingFavorite, setIsPendingFavorite] = useState(false);

  // State for header info fetched within this component
  const [traderHeaderInfo, setTraderHeaderInfo] =
    useState<TraderHeaderInfo | null>({ trader_name: traderName });

  // Keep selectedTraderName state, initialized with traderName prop
  const [selectedTraderName, setSelectedTraderName] =
    useState<string>(traderName);

  const isFavorite = useMemo(() => {
    if (!traderPnlData) return false;
    return (
      traderPnlData?.some(
        (trader: any) => trader.trader === traderId && trader.isFavorite
      ) || false
    );
  }, [traderPnlData, traderId]);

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

  const [items, setItems] = useState<Item[]>([]);

  const [loadingStates, setLoadingStates] = useState({
    header: true, // Added loading state for header
    markets: true,
    pnl: false,
    value: false,
    history: true,
    tagPerformance: false,
    cryptoData: false
  });

  const [filterStates, setFilterStates] = useState({
    eventTitles: initialEventTitles,
    questions: initialQuestions,
    tags: initialTags,
    historicalEventTitle: null as string | null,
    startDate: null as Date | null,
    endDate: null as Date | null,
    tagPerformanceTags: [] as string[]
  });

  const [dataStates, setDataStates] = useState({
    polymarketPnL: null as number | null,
    polymarketValue: null as number | null,
    pnlHistory: [] as PnLDataPoint[],
    historyItems: [] as HistoryItem[],
    tagPerformanceItems: [] as any[],
    cryptoInfo: null as {
      cryptoInfo: { crypto_wallet: string; crypto_name: string } | null;
      duneBalances: DuneBalanceItem[] | null;
    } | null,
    lastFetchedHistoricalFilter: undefined as string | null | undefined, // Added for historical data caching
    usdcValueOnPolygon: null as number | null // Added for USDC balance
  });

  const [tradersSorting, setTradersSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);
  const [positionsSorting, setPositionsSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);
  const [historySorting, setHistorySorting] = useState<SortingState>([
    { id: 'dt', desc: true }
  ]);

  const [tagPerformanceSorting, setTagPerformanceSorting] =
    useState<SortingState>([{ id: 'overall_gain', desc: true }]);

  // Add sorting state for crypto balances table
  const [cryptoBalancesSorting, setCryptoBalancesSorting] =
    useState<SortingState>([
      { id: 'value_usd', desc: true } // Default sort by value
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

  const handleTagPerformanceTagSelect = (tagPerformanceTags: string[]) => {
    setFilterStates({ ...filterStates, tagPerformanceTags });
  };

  const filteredItems = useFilteredItems(
    items,
    filterStates.questions,
    filterStates.eventTitles,
    filterStates.tags
  );

  const { gains: totalGainsRankedData, losses: totalLossesRankedData } =
    useTotalGainsLossesRankedData(
      items,
      filterStates.questions,
      filterStates.eventTitles,
      filterStates.tags
    )();

  // Calculate metrics for the Positions tab based on filteredItems
  const positionMetrics = useMemo(() => {
    if (!filteredItems) return { totalPnL: 0, totalValue: 0, count: 0 };
    const totalPnL = filteredItems.reduce(
      (sum, item) => sum + Number(item.overall_gain_usd || 0),
      0
    );
    const totalValue = filteredItems.reduce(
      (sum, item) => sum + Number(item.current_value || 0),
      0
    );
    const count = filteredItems.length;
    return { totalPnL, totalValue, count };
  }, [filteredItems]);

  // Filter out positions with zero current_value for the shares chart
  const filteredItemsWithValue = useMemo(() => {
    return filteredItems.filter((item) => Number(item.current_value || 0) >= 1);
  }, [filteredItems]);

  // Create ranked data with market icons for the position charts
  const currentValueRankedData = useMemo(() => {
    const aggregatedData = filteredItems.reduce(
      (
        acc: Record<
          string,
          {
            event_title: string;
            question: string;
            event_id: string;
            market_icon?: string;
            value: number;
          }
        >,
        item
      ) => {
        const label = `${item.event_title || 'Unknown Event'} - ${item.question || 'Unknown Question'}`;
        const value = Number(item.current_value || 0);

        if (value >= 1) {
          if (!acc[label]) {
            acc[label] = {
              event_title: item.event_title || 'Unknown Event',
              question: item.question || 'Unknown Question',
              event_id: item.event_id,
              market_icon: item.market_icon,
              value: 0
            };
          }
          acc[label].value += value;
        }
        return acc;
      },
      {}
    );

    return Object.entries(aggregatedData)
      .sort(([, a], [, b]) => b.value - a.value)
      .map(([label, data], index) => ({
        rank: index + 1,
        question: label, // Keep this for compatibility with PositionRankedList
        event_title: data.event_title,
        actual_question: data.question,
        event_id: data.event_id,
        market_icon: data.market_icon,
        value: data.value,
        fill: '#676767'
      }));
  }, [filteredItems]);

  const currentSharesRankedData = useMemo(() => {
    const aggregatedData = filteredItemsWithValue.reduce(
      (
        acc: Record<
          string,
          {
            event_title: string;
            question: string;
            event_id: string;
            market_icon?: string;
            value: number;
          }
        >,
        item
      ) => {
        const label = `${item.event_title || 'Unknown Event'} - ${item.question || 'Unknown Question'}`;
        const value = Number(item.current_shares || 0);

        if (value > 0) {
          if (!acc[label]) {
            acc[label] = {
              event_title: item.event_title || 'Unknown Event',
              question: item.question || 'Unknown Question',
              event_id: item.event_id,
              market_icon: item.market_icon,
              value: 0
            };
          }
          acc[label].value += value;
        }
        return acc;
      },
      {}
    );

    return Object.entries(aggregatedData)
      .sort(([, a], [, b]) => b.value - a.value)
      .map(([label, data], index) => ({
        rank: index + 1,
        question: label, // Keep this for compatibility with PositionRankedList
        event_title: data.event_title,
        actual_question: data.question,
        event_id: data.event_id,
        market_icon: data.market_icon,
        value: data.value,
        fill: '#676767'
      }));
  }, [filteredItemsWithValue]);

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

  const winningTagsRankedData = useTagRankedData(
    filteredItems,
    true,
    filterStates.tags
  );
  const losingTagsRankedData = useTagRankedData(
    filteredItems,
    false,
    filterStates.tags
  );

  const filteredTagPerformanceItems = useMemo(() => {
    return dataStates.tagPerformanceItems.filter((item) => {
      return (
        filterStates.tagPerformanceTags.length === 0 ||
        filterStates.tagPerformanceTags.includes(item.tag)
      );
    });
  }, [dataStates.tagPerformanceItems, filterStates.tagPerformanceTags]);

  const totalCryptoValue = useMemo(() => {
    if (
      dataStates.cryptoInfo?.duneBalances &&
      dataStates.cryptoInfo.duneBalances.length > 0
    ) {
      return dataStates.cryptoInfo.duneBalances.reduce(
        (sum, balance) => sum + (balance.value_usd || 0),
        0
      );
    }
    return 0;
  }, [dataStates.cryptoInfo?.duneBalances]);

  const grandTotalValue = useMemo(() => {
    return (
      (traderHeaderInfo?.total_current_value || 0) +
      totalCryptoValue +
      (dataStates.usdcValueOnPolygon || 0)
    );
  }, [
    traderHeaderInfo?.total_current_value,
    totalCryptoValue,
    dataStates.usdcValueOnPolygon
  ]);

  const handleFavoriteClick = async () => {
    if (!authenticated) {
      setShowDialog(true);
      return;
    }

    try {
      setIsPendingFavorite(true);

      await updateFavorite({
        traderId: traderId,
        isFavorite: !isFavorite
      });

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

  // Fetch basic header data and polymarket specific data on mount
  useEffect(() => {
    const fetchHeaderData = async () => {
      if (!traderId) return;

      setLoadingStates((prev) => ({
        ...prev,
        header: true,
        cryptoData: true,
        markets: true
      })); // Also set markets loading to true

      try {
        const [
          dashboardResponse,
          pnlResponse,
          valueResponse,
          cryptoResponse,
          positionsResponse // Added positionsResponse
        ] = await Promise.allSettled([
          fetch('/api/traders-dashboard', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ trader_id: traderId })
          }),
          fetch(`/api/polymarket-pnl?address=${traderId}`),
          fetch(`/api/polymarket-value?address=${traderId}`),
          fetch('/api/traders-crypto', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ trader_id: traderId })
          }),
          fetch('/api/traders-positions', {
            // Added positions fetch call
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ trader_id: traderId })
          })
        ]);

        let headerInfo: Partial<TraderHeaderInfo> = { trader_name: traderName };
        let polyPnL: number | null = null;
        let polyValue: number | null = null;
        let cryptoInfoData: {
          cryptoInfo: { crypto_wallet: string; crypto_name: string } | null;
          duneBalances: DuneBalanceItem[] | null;
        } | null = null;
        let positionsDataItems: Item[] = []; // For positions data
        let usdcValueFromApi: number | null = null;

        // Process dashboard response
        if (
          dashboardResponse.status === 'fulfilled' &&
          dashboardResponse.value.ok
        ) {
          const dashboardData = await dashboardResponse.value.json();
          if (dashboardData.data && dashboardData.data.length > 0) {
            headerInfo = { ...dashboardData.data[0], trader_name: traderName };
          }
        }

        // Process Polymarket PnL response
        if (pnlResponse.status === 'fulfilled' && pnlResponse.value.ok) {
          const pnlData = await pnlResponse.value.json();
          polyPnL = pnlData.amount;
        } else {
          console.error('Failed to fetch Polymarket PnL');
        }

        // Process Polymarket Value response
        if (valueResponse.status === 'fulfilled' && valueResponse.value.ok) {
          const valueData = await valueResponse.value.json();
          polyValue = valueData.amount;
        } else {
          console.error('Failed to fetch Polymarket Value');
        }

        // Process Crypto response
        if (cryptoResponse.status === 'fulfilled' && cryptoResponse.value.ok) {
          const apiResponse = await cryptoResponse.value.json();
          const responsePayload = apiResponse.data;
          let parsedBalances: DuneBalanceItem[] | null = null;
          if (responsePayload?.duneBalancesRaw) {
            try {
              const parsedDuneData: DuneBalancesResponse = JSON.parse(
                responsePayload.duneBalancesRaw
              );
              parsedBalances = (parsedDuneData.balances || [])
                .filter(
                  (balance) =>
                    typeof balance.value_usd === 'number' &&
                    !isNaN(balance.value_usd)
                )
                .filter((balance) => Math.round(balance.value_usd ?? 0) > 1);
            } catch (parseError) {
              console.error('Error parsing Dune balances JSON:', parseError);
            }
          }
          cryptoInfoData = {
            cryptoInfo: responsePayload?.cryptoInfo || null,
            duneBalances: parsedBalances
          };
          // Extract USDC value
          if (typeof responsePayload?.usdcValueOnPolygon === 'number') {
            usdcValueFromApi = responsePayload.usdcValueOnPolygon;
          }
        } else {
          console.error('Failed to fetch crypto data during initial load');
        }

        // Process Positions response
        if (
          positionsResponse.status === 'fulfilled' &&
          positionsResponse.value.ok
        ) {
          const posData = await positionsResponse.value.json();
          positionsDataItems = posData.data || [];
        } else {
          console.error('Failed to fetch positions data during initial load');
        }

        setTraderHeaderInfo(headerInfo as TraderHeaderInfo);
        setSelectedTraderName(traderName);
        setItems(positionsDataItems); // Set items state here
        setDataStates((prev) => ({
          ...prev,
          polymarketPnL: polyPnL,
          polymarketValue: polyValue,
          cryptoInfo: cryptoInfoData,
          usdcValueOnPolygon: usdcValueFromApi // Set USDC value in state
        }));
      } catch (error) {
        console.error('Error fetching header data:', error);
        setTraderHeaderInfo({ trader_name: traderName });
        setSelectedTraderName(traderName);
        setItems([]); // Reset items on error
        setDataStates((prev) => ({
          ...prev,
          polymarketPnL: null,
          polymarketValue: null,
          cryptoInfo: null,
          usdcValueOnPolygon: null // Reset USDC value on error
        }));
      } finally {
        setLoadingStates((prev) => ({
          ...prev,
          header: false,
          cryptoData: false,
          markets: false
        })); // Also set markets loading to false
      }
    };

    fetchHeaderData();
  }, [traderId, traderName]);

  // UseEffect for Historical Tab Data
  useEffect(() => {
    const fetchHistoricalTabData = async () => {
      if (!traderId || activeTab !== 'historical') return;

      // Check if data for the current filter is already cached
      if (
        dataStates.pnlHistory.length > 0 &&
        dataStates.historyItems.length > 0 &&
        dataStates.lastFetchedHistoricalFilter ===
          filterStates.historicalEventTitle
      ) {
        return; // Data already loaded for this filter configuration
      }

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
          historyItems: positionHistoryData.data || [],
          lastFetchedHistoricalFilter: filterStates.historicalEventTitle // Store the filter used for this fetch
        }));
      } catch (error) {
        console.error('Error fetching historical data:', error);
        // Optionally, reset lastFetchedHistoricalFilter or pnlHistory on error if a retry for the same filter is desired next time
        setDataStates((prev) => ({
          ...prev,
          pnlHistory: [],
          historyItems: []
          // lastFetchedHistoricalFilter: undefined // Or keep it to prevent retrying a failing filter immediately
        }));
      } finally {
        setLoadingStates((prev) => ({
          ...prev,
          history: false
        }));
      }
    };

    fetchHistoricalTabData();
  }, [traderId, activeTab, filterStates.historicalEventTitle]);

  // UseEffect for Tag Performance Tab
  useEffect(() => {
    const fetchTagPerformanceData = async () => {
      if (!traderId || activeTab !== 'categories') return;

      // Check if data is already cached
      if (dataStates.tagPerformanceItems.length > 0) {
        return; // Data already loaded
      }

      try {
        setLoadingStates((prev) => ({
          ...prev,
          tagPerformance: true
        }));

        const tagPerformanceResponse = await fetch(
          '/api/traders-tag-performance',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ trader_id: traderId })
          }
        );

        const tagPerformanceData = await tagPerformanceResponse.json();
        setDataStates((prev) => ({
          ...prev,
          tagPerformanceItems: tagPerformanceData.data || []
        }));
      } catch (error) {
        console.error('Error fetching tag performance data:', error);
      } finally {
        setLoadingStates((prev) => ({
          ...prev,
          tagPerformance: false
        }));
      }
    };

    fetchTagPerformanceData();
  }, [traderId, activeTab]);

  return (
    <main>
      <div className="flex-grow bg-[#191919]">
        <div className="max-w-7xl mx-auto pt-6 pb-8 sm:px-6 lg:px-8">
          <div className="px-4 sm:px-0">
            <div className="flex flex-col gap-4">
              {/* Trader Name and Star Button */}
              {loadingStates.header ? (
                <div className="flex items-center gap-3">
                  <div className="h-10 bg-white/20 rounded w-1/2 animate-pulse"></div>
                  <div className="h-8 w-8 bg-white/20 rounded-lg animate-pulse"></div>
                  <div className="h-8 w-8 bg-white/20 rounded-full animate-pulse"></div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2 sm:gap-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <h1 className="text-4xl font-display text-white">
                      {selectedTraderName}
                    </h1>
                    {/* Desktop: Rank Card next to trader name */}
                    {traderHeaderInfo?.rank !== undefined && (
                      <div className="hidden sm:block bg-amber-500/30 backdrop-blur-sm rounded-xl px-3 py-1.5 shadow border border-amber-500/50">
                        <div className="flex items-center gap-2">
                          <TrophyIcon className="h-4 w-4 text-amber-400" />
                          <div>
                            <div className="text-white font-semibold text-sm">
                              <span className="text-white/70 text-sm mr-2">
                                Rank
                              </span>
                              #{traderHeaderInfo.rank.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    {/* Mobile: Rank Card and icons in same row */}
                    <div className="flex sm:hidden items-center gap-3 mt-2">
                      {traderHeaderInfo?.rank !== undefined && (
                        <div className="bg-amber-500/30 backdrop-blur-sm rounded-lg px-3 py-1 shadow border border-amber-500/50">
                          <div className="flex items-center gap-2">
                            <TrophyIcon className="h-4 w-4 text-amber-400" />
                            <div>
                              <div className="text-white font-semibold text-sm">
                                <span className="text-white/70 text-sm mr-2">
                                  Rank
                                </span>
                                #{traderHeaderInfo.rank.toLocaleString()}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      <button
                        onClick={() => {
                          track('CopyTradeClick', {
                            source: 'trader_detail',
                            trader: traderId
                          });
                          window.open(
                            `https://polycule.trade/copy/${traderId}`,
                            '_blank'
                          );
                        }}
                        className="bg-green-500/20 backdrop-blur-sm hover:bg-green-500/30 transition-colors rounded-lg px-2 py-1 flex items-center gap-1.5 text-white text-xs font-medium border border-green-500/30"
                      >
                        <img
                          src="/polycule.jpg"
                          alt="Polycule"
                          className="h-5 w-5 rounded-full object-cover"
                        />
                        Copy Trade
                      </button>
                      <a
                        href={`https://polymarket.com/profile/${traderId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center hover:shadow-md hover:shadow-white w-fit rounded-full"
                      >
                        <img
                          src="/polymarket-icon.png"
                          alt="Polymarket"
                          className="h-6 w-6 rounded-full"
                        />
                      </a>
                      <button
                        onClick={handleFavoriteClick}
                        disabled={isPendingFavorite}
                        className="p-1 hover:bg-white/10 rounded-full transition-colors"
                      >
                        {isPendingFavorite ? (
                          <Loader2 className="h-6 w-6 animate-spin text-white" />
                        ) : isFavorite ? (
                          <StarIcon className="h-5 w-5 text-yellow-500 fill-yellow-500 drop-shadow-[0_0_4px_rgba(234,179,8,0.5)]" />
                        ) : (
                          <StarIcon className="h-6 w-6 text-white" />
                        )}
                      </button>
                    </div>
                  </div>
                  {/* Desktop: Icons moved to the right */}
                  <div className="hidden sm:flex items-center gap-3 mt-2 sm:mt-0">
                    <button
                      onClick={() => {
                        track('CopyTradeClick', {
                          source: 'trader_detail',
                          trader: traderId
                        });
                        window.open(
                          `https://polycule.trade/copy/${traderId}`,
                          '_blank'
                        );
                      }}
                      className="bg-green-500/20 backdrop-blur-sm hover:bg-green-500/30 transition-colors rounded-lg px-3 py-1.5 flex items-center gap-1.5 text-white text-xs font-medium border border-green-500/30"
                    >
                      <img
                        src="/polycule.jpg"
                        alt="Polycule"
                        className="h-5 w-5 rounded-full object-cover"
                      />
                      Copy Trade
                    </button>
                    <a
                      href={`https://polymarket.com/profile/${traderId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center hover:shadow-md hover:shadow-white w-fit rounded-full"
                    >
                      <img
                        src="/polymarket-icon.png"
                        alt="Polymarket"
                        className="h-6 w-6 rounded-full"
                      />
                    </a>
                    <button
                      onClick={handleFavoriteClick}
                      disabled={isPendingFavorite}
                      className="p-1 hover:bg-white/10 rounded-full transition-colors"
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
                </div>
              )}

              {/* Key Metrics Bar */}
              {loadingStates.header ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:flex md:flex-row flex-wrap gap-3 mt-1">
                  <div className="h-14 bg-white/10 rounded-xl w-24 animate-pulse"></div>
                  <div className="h-14 bg-white/10 rounded-xl flex-grow animate-pulse"></div>
                  <div className="h-14 bg-white/10 rounded-xl w-24 animate-pulse"></div>
                  <div className="h-14 bg-white/10 rounded-xl w-32 animate-pulse"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:flex md:flex-row flex-wrap gap-3 mt-1">
                  <div className="col-span-1 md:hidden"></div>{' '}
                  {/* Spacer for mobile grid */}
                  {/* Overall PnL Container */}
                  <div className="flex flex-col w-full sm:w-auto col-span-2">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 shadow border border-white/10 flex-grow md:flex-grow-0">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="col-span-1 md:col-span-1">
                          <div className="text-white/70 text-xs">
                            Polymarket PnL
                          </div>
                          <div className="text-white font-semibold text-lg">
                            {traderHeaderInfo?.overall_gain !== undefined &&
                            traderHeaderInfo.overall_gain < 0
                              ? `-$${Math.abs(
                                  traderHeaderInfo.overall_gain
                                ).toLocaleString(undefined, {
                                  minimumFractionDigits: 0,
                                  maximumFractionDigits: 0
                                })}`
                              : `$${
                                  traderHeaderInfo?.overall_gain?.toLocaleString(
                                    undefined,
                                    {
                                      minimumFractionDigits: 0,
                                      maximumFractionDigits: 0
                                    }
                                  ) ?? 'N/A'
                                }`}
                          </div>
                        </div>

                        <div className="grid grid-cols-3 col-span-1 md:col-span-3 gap-4 mt-0 md:mt-0 pt-3 md:pt-0 border-t border-white/20 md:border-t-0">
                          <div className="col-span-1 md:border-l md:border-white/20 md:pl-4">
                            <div className="text-white/70 text-xs">
                              Total Gains
                            </div>
                            <div className="text-green-300 font-semibold">
                              +$
                              {(traderHeaderInfo
                                ? Math.round(traderHeaderInfo.win_amount || 0)
                                : 0
                              ).toLocaleString()}
                            </div>
                          </div>

                          <div className="col-span-1">
                            <div className="text-white/70 text-xs">
                              Total Losses
                            </div>
                            <div className="text-red-300 font-semibold">
                              -$
                              {(traderHeaderInfo
                                ? Math.abs(
                                    Math.round(
                                      traderHeaderInfo.loss_amount || 0
                                    )
                                  )
                                : 0
                              ).toLocaleString()}
                            </div>
                          </div>
                          <div className="col-span-1">
                            <div className="text-white/70 text-xs">
                              Win Rate
                            </div>
                            <div className="text-white font-semibold">
                              {(
                                (traderHeaderInfo?.win_rate || 0) * 100
                              ).toFixed(1)}
                              %
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    {dataStates.polymarketPnL !== null &&
                      dataStates.polymarketPnL !== 0 &&
                      traderHeaderInfo?.overall_gain !== undefined && (
                        <span className="mt-1 text-white/70 text-xs pl-1">
                          {(
                            (traderHeaderInfo.overall_gain /
                              dataStates.polymarketPnL -
                              1) *
                            100
                          ).toFixed(1) === '-0.0'
                            ? '0.0'
                            : (
                                (traderHeaderInfo.overall_gain /
                                  dataStates.polymarketPnL -
                                  1) *
                                100
                              ).toFixed(1)}
                          % diff from Polymarket
                        </span>
                      )}
                  </div>
                  <div className="flex flex-col w-full sm:w-auto col-span-2">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 shadow border border-white/10">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="col-span-1 md:col-span-1">
                          <span className="text-white/70 text-xs">
                            Total Value
                          </span>
                          <div className="text-white font-semibold text-lg">
                            ${Math.round(grandTotalValue).toLocaleString()}
                          </div>
                        </div>

                        <div className="grid grid-cols-3 col-span-1 md:col-span-3 gap-2 mt-0 md:mt-0 pt-3 md:pt-0 border-t border-white/20 md:border-t-0">
                          <div className="col-span-1 md:border-l md:border-white/20 md:pl-4">
                            <span className="text-white/70 text-xs">
                              Polymarket Positions
                            </span>
                            <div className="text-white font-semibold">
                              $
                              {Math.round(
                                traderHeaderInfo?.total_current_value || 0
                              ).toLocaleString()}
                            </div>
                          </div>
                          {dataStates.usdcValueOnPolygon !== null && (
                            <div className="col-span-1">
                              <span className="text-white/70 text-xs">
                                Polymarket USDC
                              </span>
                              <div className="text-white font-semibold">
                                $
                                {Math.round(
                                  dataStates.usdcValueOnPolygon
                                ).toLocaleString()}
                              </div>
                            </div>
                          )}
                          <div className="col-span-1">
                            <span className="text-white/70 text-xs">
                              Crypto Holdings
                            </span>
                            <div className="text-white font-semibold">
                              ${Math.round(totalCryptoValue).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    {dataStates.polymarketValue !== null &&
                      dataStates.polymarketValue !== 0 &&
                      traderHeaderInfo?.total_current_value !== undefined && (
                        <span className="mt-1 text-white/70 text-xs pl-1">
                          {(
                            (traderHeaderInfo.total_current_value /
                              dataStates.polymarketValue -
                              1) *
                            100
                          ).toFixed(1) === '-0.0'
                            ? '0.0'
                            : (
                                (traderHeaderInfo.total_current_value /
                                  dataStates.polymarketValue -
                                  1) *
                                100
                              ).toFixed(1)}
                          % diff from Polymarket
                        </span>
                      )}
                  </div>
                </div>
              )}
              {/* Display Tags START */}
              {loadingStates.header ? (
                <div className="h-6 bg-white/20 rounded w-3/4 animate-pulse mt-2"></div>
              ) : (
                traderHeaderInfo?.tags && (
                  <div className="flex flex-wrap gap-2">
                    {traderHeaderInfo.tags.split(';').map((tag, index) => (
                      <span
                        key={index}
                        className="bg-[#191919]/30 border border-white/20 px-3 py-1 rounded-full text-white/90 text-xs"
                      >
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )
              )}
              {/* Display Tags END */}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <Tabs
              value={activeTab}
              className="w-full"
              onValueChange={handleTabChange}
            >
              <div className="flex justify-start mb-6">
                <TabsList className="relative bg-white border border-gray-200">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="positions">Positions</TabsTrigger>
                  <TabsTrigger value="historical">Historical PnL</TabsTrigger>
                  <TabsTrigger value="categories">Categories</TabsTrigger>
                  <TabsTrigger value="trades">Trades</TabsTrigger>
                  <TabsTrigger value="crypto">Crypto</TabsTrigger>
                  <TabsTrigger value="transfers">
                    Deposits/Withdrawals{' '}
                    <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full ml-1">
                      Beta
                    </span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="overview">
                <div className="grid gap-4 grid-cols-1 md:grid-cols-3 mb-6">
                  <PositionsOverview
                    currentValueRankedData={currentValueRankedData}
                    currentSharesRankedData={currentSharesRankedData}
                    isLoading={loadingStates.markets}
                  />
                  <WinsLossesOverview
                    totalGainsRankedData={totalGainsRankedData}
                    totalLossesRankedData={totalLossesRankedData}
                    isLoading={loadingStates.markets}
                  />
                  <CategoriesOverview
                    winningTagsRankedData={winningTagsRankedData}
                    losingTagsRankedData={losingTagsRankedData}
                    isLoading={loadingStates.markets}
                  />
                </div>
              </TabsContent>

              <TabsContent value="positions">
                <div>
                  <h2 className="text-2xl font-display mt-2 mb-4 text-gray-800 border-b pb-2 border-gray-200 col-span-2">
                    Positions
                  </h2>
                  {/* Metric Cards for Positions Tab */}
                  <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 mb-6">
                    <MetricCard
                      title="Total PnL"
                      value={positionMetrics.totalPnL}
                      format="currency"
                      icon={TrendingUp}
                      isLoading={loadingStates.markets}
                      valueClassName={
                        positionMetrics.totalPnL > 0
                          ? 'text-data-good'
                          : positionMetrics.totalPnL < 0
                            ? 'text-data-bad'
                            : ''
                      }
                      iconClassName={
                        positionMetrics.totalPnL > 0
                          ? 'text-data-good'
                          : positionMetrics.totalPnL < 0
                            ? 'text-data-bad'
                            : 'text-gray-600'
                      }
                      iconBgClassName={
                        positionMetrics.totalPnL > 0
                          ? 'bg-data-good/10'
                          : positionMetrics.totalPnL < 0
                            ? 'bg-data-bad/10'
                            : 'bg-gray-100'
                      }
                    />
                    <MetricCard
                      title="Current Value"
                      value={positionMetrics.totalValue}
                      format="currency"
                      icon={DollarSign}
                      isLoading={loadingStates.markets}
                    />
                    <MetricCard
                      title="Positions"
                      value={positionMetrics.count}
                      format="number"
                      icon={List}
                      isLoading={loadingStates.markets}
                    />
                  </div>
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
                        <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
                      </div>
                    ) : (
                      <DataTable
                        columns={DetailColumns}
                        data={filteredItems}
                        sorting={positionsSorting}
                        onSortingChange={setPositionsSorting}
                      />
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="historical">
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                  <h2 className="text-2xl font-display mb-2 text-gray-800 border-b pb-2 border-gray-200 col-span-1 sm:col-span-2">
                    PnL Over Time
                  </h2>
                  <div>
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

                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                  <div className="col-span-2 mb-6">
                    {loadingStates.history ? (
                      <div className="flex justify-center items-center h-64 flex-col">
                        <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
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

                <div className="mt-2">
                  <h2 className="text-2xl font-display mt-2 mb-4 text-gray-800 border-b pb-2 border-gray-200 col-span-2">
                    Daily PnL By Position
                  </h2>
                  <div>
                    {loadingStates.history ? (
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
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

              <TabsContent value="categories">
                <div>
                  <h2 className="text-2xl font-display mt-2 mb-4 text-gray-800 border-b pb-2 border-gray-200 col-span-2">
                    Performance by Category
                  </h2>
                  <div className="mb-6 w-full md:w-1/3">
                    <TagFilter
                      tags={dataStates.tagPerformanceItems
                        .map((item) => item.tag)
                        .filter(
                          (tag): tag is string =>
                            typeof tag === 'string' && tag.trim() !== ''
                        )
                        .filter(
                          (tag, index, self) => self.indexOf(tag) === index
                        )
                        .sort((a, b) => a.localeCompare(b))}
                      selectedTags={filterStates.tagPerformanceTags}
                      onSelect={handleTagPerformanceTagSelect}
                    />
                  </div>
                  <div>
                    {loadingStates.tagPerformance ? (
                      <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
                      </div>
                    ) : (
                      <DataTable
                        columns={CategoryPerformanceColumns}
                        data={filteredTagPerformanceItems}
                        sorting={tagPerformanceSorting}
                        onSortingChange={setTagPerformanceSorting}
                      />
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="crypto">
                <div>
                  {loadingStates.cryptoData ? (
                    <div className="flex justify-center items-center h-64">
                      <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
                    </div>
                  ) : dataStates.cryptoInfo?.cryptoInfo ? (
                    <>
                      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 mb-6">
                        {/* Name Card */}
                        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
                          <p className="text-xs text-gray-500 font-medium mb-1 uppercase tracking-wider">
                            Name
                          </p>
                          <p className="text-lg font-semibold text-gray-800 break-words">
                            {dataStates.cryptoInfo?.cryptoInfo?.crypto_name ||
                              'N/A'}
                          </p>
                        </div>

                        {/* Address Card */}
                        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
                          <p className="text-xs text-gray-500 font-medium mb-1 uppercase tracking-wider">
                            Address
                          </p>
                          <div className="flex items-center bg-gray-100 p-2 rounded-md border border-gray-200 group hover:border-gray-300 transition-colors">
                            <p className="text-sm font-mono text-gray-700 break-all flex-grow mr-2 overflow-hidden overflow-ellipsis whitespace-nowrap group-hover:whitespace-normal">
                              {dataStates.cryptoInfo?.cryptoInfo?.crypto_wallet}
                            </p>
                            <a
                              href={`https://blockscan.com/address/${dataStates.cryptoInfo?.cryptoInfo?.crypto_wallet}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-700 transition-colors flex-shrink-0"
                              title="View on Blockscan"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                />
                              </svg>
                            </a>
                          </div>
                        </div>
                      </div>

                      {dataStates.cryptoInfo?.duneBalances &&
                        dataStates.cryptoInfo.duneBalances.length > 0 && (
                          <div className="my-8">
                            <h3 className="text-xl font-display mb-4 text-gray-700 border-b pb-1 border-gray-200">
                              Tokens
                            </h3>
                            <DataTable
                              columns={CryptoBalancesColumns}
                              data={dataStates.cryptoInfo.duneBalances}
                              sorting={cryptoBalancesSorting}
                              onSortingChange={setCryptoBalancesSorting}
                            />
                          </div>
                        )}
                    </>
                  ) : (
                    <div className="bg-white p-6 rounded-lg shadow border border-gray-200 text-center mb-6">
                      <p className="text-gray-600">
                        No associated crypto wallet found for this trader.
                      </p>
                    </div>
                  )}

                  {/* Show message if Dune call failed/returned no data but ClickHouse found a wallet */}
                  {dataStates.cryptoInfo?.cryptoInfo &&
                    dataStates.cryptoInfo?.duneBalances === null &&
                    !loadingStates.cryptoData && (
                      <div className="mt-6 bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                        <p className="text-sm text-yellow-700">
                          Could not retrieve balances data from Dune API.
                        </p>
                      </div>
                    )}
                </div>
              </TabsContent>

              <TabsContent value="trades">
                <div>
                  <h2 className="text-2xl font-display mt-2 mb-4 text-gray-800 border-b pb-2 border-gray-200 col-span-2">
                    Trade History
                  </h2>

                  {activeTab === 'trades' && (
                    <TradesDashboardWrapper
                      traderId={traderId}
                      isActive={activeTab === 'trades'}
                    />
                  )}
                </div>
              </TabsContent>

              <TabsContent value="transfers">
                <div>
                  <h2 className="text-2xl font-display mt-2 mb-4 text-gray-800 border-b pb-2 border-gray-200 col-span-2">
                    Deposits & Withdrawals{' '}
                    <span className="text-sm bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full ml-2">
                      Beta
                    </span>
                  </h2>

                  {activeTab === 'transfers' && (
                    <TransfersDashboardWrapper
                      traderId={traderId}
                      isActive={activeTab === 'transfers'}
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

const useTotalGainsLossesRankedData = (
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
          {
            value: number;
            event_title: string;
            event_id: string;
            market_icon?: string;
          }
        >,
        item: Item
      ) => {
        if (item.event_title && item.event_title !== 'Unknown Event') {
          if (!acc[item.event_title]) {
            acc[item.event_title] = {
              value: 0,
              event_title: item.event_title,
              event_id: item.event_id,
              market_icon: item.market_icon
            };
          }
          acc[item.event_title].value +=
            Number(item.realized_gain_usd) + Number(item.unrealized_gain_usd);
        }
        return acc;
      },
      {} as Record<
        string,
        {
          value: number;
          event_title: string;
          event_id: string;
          market_icon?: string;
        }
      >
    );

    const sortedData = Object.entries(netByEventTitle).sort(
      (a, b) => Math.abs(b[1].value) - Math.abs(a[1].value)
    );

    const gains: RankedWinLossItem[] = sortedData
      .filter(([_, { value }]) => value > 0)
      .slice(0, 100)
      .map(([event_title, { value, event_id, market_icon }], index) => ({
        rank: index + 1,
        event_title,
        event_id,
        value: Number(value.toFixed(2)),
        market_icon,
        isLoss: false
      }));

    const losses: RankedWinLossItem[] = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 100)
      .map(([event_title, { value, event_id, market_icon }], index) => ({
        rank: index + 1,
        event_title,
        event_id,
        value: Number(Math.abs(value).toFixed(2)),
        market_icon,
        isLoss: true
      }));

    return { gains, losses };
  }, [filteredItems]);
};

// TradesDashboardWrapper component for the Trades tab
interface TradesDashboardWrapperProps {
  traderId: string;
  isActive: boolean;
}

function TradesDashboardWrapper({
  traderId,
  isActive
}: TradesDashboardWrapperProps) {
  const [tradesSorting, setTradesSorting] = useState<SortingState>([
    { id: 'trade_dttm', desc: true }
  ]);
  const [pageSize, setPageSize] = useState<number>(20);
  const { activityTradesQuery } = usePolymarketData();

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

  // Market search states
  const [marketQuery, setMarketQuery] = useState<string>('');
  const [marketOptions, setMarketOptions] = useState<
    Array<{ event_id: string; event_title: string }>
  >([]);
  const [selectedMarkets, setSelectedMarkets] = useState<
    Array<{ event_id: string; event_title: string }>
  >([]);
  const [tempSelectedMarkets, setTempSelectedMarkets] = useState<
    Array<{ event_id: string; event_title: string }>
  >([]);
  const [loadingMarkets, setLoadingMarkets] = useState<boolean>(false);
  const [showMarketDropdown, setShowMarketDropdown] = useState<boolean>(false);
  const [marketSearchTimeout, setMarketSearchTimeout] =
    useState<NodeJS.Timeout | null>(null);

  // Market search handler
  const handleMarketSearch = (query: string) => {
    setMarketQuery(query);
    if (marketSearchTimeout) clearTimeout(marketSearchTimeout);
    if (!query || query.length < 2) {
      setMarketOptions([]);
      setLoadingMarkets(false);
      return;
    }
    setLoadingMarkets(true);
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch('/api/markets-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query })
        });
        if (!response.ok) throw new Error('Failed to fetch markets');
        const data = await response.json();
        setMarketOptions(data.data || []);
      } catch (error) {
        console.error('Error searching markets:', error);
      } finally {
        setLoadingMarkets(false);
      }
    }, 300);
    setMarketSearchTimeout(timeout);
  };

  // Market selection helpers
  const isMarketSelected = (marketId: string) =>
    tempSelectedMarkets.some((m) => m.event_id === marketId);

  const toggleMarketSelection = (market: {
    event_id: string;
    event_title: string;
  }) => {
    setTempSelectedMarkets((prev) => {
      const isSelected = prev.some((m) => m.event_id === market.event_id);
      return isSelected
        ? prev.filter((m) => m.event_id !== market.event_id)
        : [...prev, market];
    });
  };

  const removeMarket = (marketId: string) => {
    setTempSelectedMarkets((prev) =>
      prev.filter((m) => m.event_id !== marketId)
    );
  };

  // Prepare query params
  const queryParams = useMemo(
    () => ({
      trader_id: traderId,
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
      event_id:
        selectedMarkets.length > 0
          ? selectedMarkets.map((m) => m.event_id).join(',')
          : undefined,
      sortBy: tradesSorting.length > 0 ? tradesSorting[0].id : undefined,
      sortDesc: tradesSorting.length > 0 ? tradesSorting[0].desc : undefined
    }),
    [
      traderId,
      valueRange,
      sideFilter,
      tradeDateRange,
      selectedMarkets,
      tradesSorting
    ]
  );

  // Initialize temp filters on mount
  useEffect(() => {
    setTempSideFilter(sideFilter);
    setTempTradeDateRange(tradeDateRange);
    setTempSelectedMarkets(selectedMarkets);
  }, []);

  // Fetch trades using the activity-trades API only when tab is active
  const { data: tradesData, isLoading: isLoadingTrades } = activityTradesQuery(
    queryParams,
    isActive // Only enable the query when tab is active
  );

  const trades = useMemo(() => tradesData?.data || [], [tradesData]);

  // Get trade columns but exclude trader column
  const columns = useMemo(() => {
    // Get the standard columns
    const allColumns = TradesColumns({ showTraderTags: false });

    // Create a new array of columns manually excluding the trader column
    // This avoids the TypeScript error with filtering by property
    return allColumns.slice(0, 1).concat(allColumns.slice(2)); // Skip index 1 which is the trader column
  }, []);

  // Handle clicks outside the market dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (showMarketDropdown) {
        const target = event.target as HTMLElement;
        if (!target.closest('.market-dropdown')) {
          setShowMarketDropdown(false);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMarketDropdown]);

  // Check if filters are dirty
  useEffect(() => {
    const valueRangeDirty =
      tempValueRange[0] !== valueRange[0] ||
      tempValueRange[1] !== valueRange[1];

    const sideFilterDirty =
      tempSideFilter.length !== sideFilter.length ||
      tempSideFilter.some((side) => !sideFilter.includes(side)) ||
      sideFilter.some((side) => !tempSideFilter.includes(side));

    const marketsFilterDirty =
      tempSelectedMarkets.length !== selectedMarkets.length ||
      tempSelectedMarkets.some(
        (m) => !selectedMarkets.some((sm) => sm.event_id === m.event_id)
      ) ||
      selectedMarkets.some(
        (m) => !tempSelectedMarkets.some((sm) => sm.event_id === m.event_id)
      );

    const tradeDateRangeDirty =
      tempTradeDateRange[0]?.getTime() !== tradeDateRange[0]?.getTime() ||
      tempTradeDateRange[1]?.getTime() !== tradeDateRange[1]?.getTime();

    setIsFilterDirty(
      valueRangeDirty ||
        sideFilterDirty ||
        marketsFilterDirty ||
        tradeDateRangeDirty
    );
  }, [
    tempValueRange,
    valueRange,
    tempSideFilter,
    sideFilter,
    tempSelectedMarkets,
    selectedMarkets,
    tempTradeDateRange,
    tradeDateRange
  ]);

  // Helper functions for filters
  const applyFilters = () => {
    setValueRange(tempValueRange);
    setSideFilter(tempSideFilter);
    setTradeDateRange(tempTradeDateRange);
    setSelectedMarkets(tempSelectedMarkets);
    setAreFiltersOpen(false);
  };

  const clearFilters = () => {
    setTempValueRange([0, 1000000]);
    setTempSideFilter([]);
    setTempTradeDateRange([null, null]);
    setTempSelectedMarkets([]);
    setMarketQuery('');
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
      selectedMarkets.length > 0 ||
      tradeDateRange[0] !== null ||
      tradeDateRange[1] !== null,
    [valueRange, sideFilter, selectedMarkets, tradeDateRange]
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
                      tempSelectedMarkets.length > 0 ||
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
                          {/* Display selected markets */}
                          {tempSelectedMarkets.map((market) => (
                            <div
                              key={market.event_id}
                              className="flex items-center gap-1 bg-data-good/10 text-data-good px-2 py-1 rounded-full text-xs"
                            >
                              <span>📊 {market.event_title}</span>
                              <button
                                onClick={() => removeMarket(market.event_id)}
                                className="text-data-good hover:text-data-good/80"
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
                      {/* Market search */}
                      <div className="market-dropdown">
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Markets
                        </h3>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-500" />
                          </div>
                          <input
                            type="text"
                            placeholder="Search markets..."
                            value={marketQuery}
                            onChange={(e) => handleMarketSearch(e.target.value)}
                            onFocus={() => setShowMarketDropdown(true)}
                            className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#191919]/50"
                          />
                          {showMarketDropdown &&
                            (marketOptions.length > 0 || loadingMarkets) && (
                              <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {loadingMarkets ? (
                                  <div className="p-3 flex items-center justify-center">
                                    <Loader2 className="h-5 w-5 animate-spin text-[#191919]" />
                                  </div>
                                ) : (
                                  marketOptions.map((market) => (
                                    <div
                                      key={market.event_id}
                                      className={cn(
                                        'p-2 hover:bg-gray-50 cursor-pointer text-sm',
                                        isMarketSelected(market.event_id) &&
                                          'bg-green-50'
                                      )}
                                      onClick={() =>
                                        toggleMarketSelection(market)
                                      }
                                    >
                                      <div className="flex items-center">
                                        <div
                                          className={cn(
                                            'w-4 h-4 mr-2 flex-shrink-0 border rounded',
                                            isMarketSelected(market.event_id)
                                              ? 'bg-[#191919] border-[#191919] flex items-center justify-center'
                                              : 'border-gray-300'
                                          )}
                                        >
                                          {isMarketSelected(
                                            market.event_id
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
                                          {market.event_title}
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
          <p>No trade data available for this trader.</p>
        </div>
      )}
    </div>
  );
}

// TransfersDashboardWrapper component for the Transfers tab
interface TransfersDashboardWrapperProps {
  traderId: string;
  isActive: boolean;
}

function TransfersDashboardWrapper({
  traderId,
  isActive
}: TransfersDashboardWrapperProps) {
  const [transfersSorting, setTransfersSorting] = useState<SortingState>([
    { id: 'block_timestamp', desc: true }
  ]);
  const [pageSize, setPageSize] = useState<number>(20);
  const { activityTransfersQuery } = usePolymarketData();

  // Filter states
  const [txTypes, setTxTypes] = useState<string[]>([]);
  const [amountRange, setAmountRange] = useState<[number, number]>([
    0, 10000000
  ]);
  const [dateRange, setDateRange] = useState<[string, string]>(['', '']);
  const [areFiltersOpen, setAreFiltersOpen] = useState<boolean>(false);
  const [isFilterDirty, setIsFilterDirty] = useState<boolean>(false);

  // Temporary filter states
  const [tempTxTypes, setTempTxTypes] = useState<string[]>([]);
  const [tempAmountRange, setTempAmountRange] = useState<[number, number]>([
    0, 10000000
  ]);
  const [tempDateRange, setTempDateRange] = useState<[string, string]>([
    '',
    ''
  ]);

  // Prepare query params
  const queryParams = useMemo(
    () => ({
      trader_id: traderId,
      tx_type: txTypes.length > 0 ? txTypes.join(',') : undefined,
      min_amount: amountRange[0] > 0 ? amountRange[0] : undefined,
      max_amount: amountRange[1] < 10000000 ? amountRange[1] : undefined,
      start_date: dateRange[0] || undefined,
      end_date: dateRange[1] || undefined,
      sortBy: transfersSorting.length > 0 ? transfersSorting[0].id : undefined,
      sortDesc:
        transfersSorting.length > 0 ? transfersSorting[0].desc : undefined
      // No limit parameter - will use API default of 5000
    }),
    [traderId, txTypes, amountRange, dateRange, transfersSorting]
  );

  // Fetch transfers using the activity-transfers API only when tab is active
  const { data: transfersData, isLoading: isLoadingTransfers } =
    activityTransfersQuery(queryParams, isActive);

  const transfers = useMemo(() => transfersData?.data || [], [transfersData]);

  // Get transfer columns but exclude trader column since we're already on the trader's page
  const columns = useMemo(() => {
    // Get the standard columns
    const allColumns = TransfersColumns();

    // Create a new array of columns excluding the trader column (index 1)
    // This avoids showing redundant trader info on the trader's own page
    return allColumns.slice(0, 1).concat(allColumns.slice(2)); // Skip index 1 which is the trader column
  }, []);

  // Calculate metrics for the transfers
  const transferMetrics = useMemo(() => {
    const totalDeposits = transfers
      .filter((t: Transfer) => t.tx_type === 'deposit')
      .reduce((sum: number, t: Transfer) => sum + Number(t.amount_usd || 0), 0);

    const totalWithdrawals = transfers
      .filter((t: Transfer) => t.tx_type === 'withdrawal')
      .reduce(
        (sum: number, t: Transfer) => sum + Math.abs(Number(t.amount_usd || 0)),
        0
      );

    const netAmount = totalDeposits - totalWithdrawals;

    return {
      totalDeposits,
      totalWithdrawals,
      netAmount
    };
  }, [transfers]);

  // Check if filters are dirty
  useEffect(() => {
    const txTypesDirty =
      tempTxTypes.length !== txTypes.length ||
      tempTxTypes.some((type) => !txTypes.includes(type));
    const amountRangeDirty =
      tempAmountRange[0] !== amountRange[0] ||
      tempAmountRange[1] !== amountRange[1];
    const dateRangeDirty =
      tempDateRange[0] !== dateRange[0] || tempDateRange[1] !== dateRange[1];

    setIsFilterDirty(txTypesDirty || amountRangeDirty || dateRangeDirty);
  }, [
    tempTxTypes,
    txTypes,
    tempAmountRange,
    amountRange,
    tempDateRange,
    dateRange
  ]);

  const applyFilters = () => {
    setTxTypes(tempTxTypes);
    setAmountRange(tempAmountRange);
    setDateRange(tempDateRange);
    setAreFiltersOpen(false);
  };

  const clearFilters = () => {
    setTempTxTypes([]);
    setTempAmountRange([0, 10000000]);
    setTempDateRange(['', '']);
    setIsFilterDirty(true);
  };

  const handleTxTypeChange = (type: string) => {
    setTempTxTypes((prev) => {
      const isSelected = prev.includes(type);
      return isSelected ? prev.filter((t) => t !== type) : [...prev, type];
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
      txTypes.length > 0 ||
      amountRange[0] > 0 ||
      amountRange[1] < 10000000 ||
      dateRange[0] !== '' ||
      dateRange[1] !== '',
    [txTypes, amountRange, dateRange]
  );

  if (isLoadingTransfers) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
      </div>
    );
  }

  return (
    <div className="pb-6">
      {/* Metric Cards for Transfers Tab */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 mb-6">
        <MetricCard
          title="Total Deposits"
          value={transferMetrics.totalDeposits}
          format="currency"
          icon={ArrowDownCircle}
          isLoading={isLoadingTransfers}
          valueClassName="text-data-good"
          iconClassName="text-data-good"
          iconBgClassName="bg-data-good/10"
        />
        <MetricCard
          title="Total Withdrawals"
          value={-transferMetrics.totalWithdrawals}
          format="currency"
          icon={ArrowUpCircle}
          isLoading={isLoadingTransfers}
          valueClassName="text-data-bad"
          iconClassName="text-data-bad"
          iconBgClassName="bg-data-bad/10"
        />
        <MetricCard
          title="Net Amount"
          value={transferMetrics.netAmount}
          format="currency"
          icon={DollarSign}
          isLoading={isLoadingTransfers}
          valueClassName={
            transferMetrics.netAmount > 0
              ? 'text-data-good'
              : transferMetrics.netAmount < 0
                ? 'text-data-bad'
                : ''
          }
          iconClassName={
            transferMetrics.netAmount > 0
              ? 'text-data-good'
              : transferMetrics.netAmount < 0
                ? 'text-data-bad'
                : 'text-gray-600'
          }
          iconBgClassName={
            transferMetrics.netAmount > 0
              ? 'bg-data-good/10'
              : transferMetrics.netAmount < 0
                ? 'bg-data-bad/10'
                : 'bg-gray-100'
          }
        />
      </div>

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
                    {/* Selected filters display */}
                    {tempTxTypes.length > 0 && (
                      <div className="pb-3 border-b border-gray-200">
                        <h3 className="font-medium text-sm mb-2 text-gray-700">
                          Selected Filters
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {tempTxTypes.map((type) => (
                            <div
                              key={type}
                              className="flex items-center gap-1 bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs"
                            >
                              <span>
                                💸{' '}
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                              </span>
                              <button
                                onClick={() => handleTxTypeChange(type)}
                                className="text-purple-800 hover:text-purple-900"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Transaction Type
                        </h3>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="type-deposit"
                              checked={tempTxTypes.includes('deposit')}
                              onCheckedChange={() =>
                                handleTxTypeChange('deposit')
                              }
                              className="data-[state=checked]:bg-[#191919]"
                            />
                            <label
                              htmlFor="type-deposit"
                              className="text-sm text-gray-700 cursor-pointer"
                            >
                              Deposits
                            </label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="type-withdrawal"
                              checked={tempTxTypes.includes('withdrawal')}
                              onCheckedChange={() =>
                                handleTxTypeChange('withdrawal')
                              }
                              className="data-[state=checked]:bg-[#191919]"
                            />
                            <label
                              htmlFor="type-withdrawal"
                              className="text-sm text-gray-700 cursor-pointer"
                            >
                              Withdrawals
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={tempDateRange[0]}
                          onChange={(e) =>
                            setTempDateRange([e.target.value, tempDateRange[1]])
                          }
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#191919]/50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={tempDateRange[1]}
                          onChange={(e) =>
                            setTempDateRange([tempDateRange[0], e.target.value])
                          }
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#191919]/50"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <RangeFilter
                        min={0}
                        max={10000000}
                        currentRange={tempAmountRange}
                        onRangeChange={setTempAmountRange}
                        title="Amount (USD)"
                        formatValue={formatCurrency}
                      />
                    </div>

                    <div className="flex justify-between pt-3 gap-2">
                      <button
                        onClick={clearFilters}
                        className="px-3 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg flex-1 flex items-center justify-center gap-1"
                      >
                        <FilterX className="h-4 w-4" />
                        Clear Filters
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
                        <Filter className="h-4 w-4" />
                        Apply Filters
                      </button>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {transfers.length > 0 ? (
        <>
          <DataTable
            columns={columns}
            data={transfers}
            sorting={transfersSorting}
            onSortingChange={setTransfersSorting}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
          />
        </>
      ) : (
        <div className="text-gray-600 text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p>No transfer data available for this trader.</p>
          {hasFilters && (
            <div className="mt-2">
              <button
                onClick={() => {
                  setTxTypes([]);
                  setAmountRange([0, 10000000]);
                  setDateRange(['', '']);
                }}
                className="text-[#191919] hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Detail;
