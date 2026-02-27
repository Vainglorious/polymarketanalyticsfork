'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Loader2, Filter, Search, FilterX, X } from 'lucide-react';
import { cn } from '@/utils';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { SortingState } from '@tanstack/react-table';
import { TradesColumns, Trade } from './TradesColumns'; // Adjusted import
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '@/components/ui/accordion';
import RangeFilter from '@/components/ui/Filters/RangeFilter';
import TagFilter from '@/components/ui/Filters/TagFilter';
import { Checkbox } from '@/components/ui/checkbox'; // Added for Side filter
import DateRangeFilter from '@/components/ui/Filters/DateRangeFilter'; // Added DateRangeFilter import
import { format } from 'date-fns'; // Added for formatting dates
import { usePolymarketData } from '@/context/DataContext'; // Added import

// Loading skeleton for table rows (can be a shared component later if desired)
const LoadingTable = () => {
  return (
    <div className="overflow-hidden border border-gray-200 rounded-lg">
      {/* Table Header */}
      <div className="border-b border-gray-200 bg-gray-50 py-3 px-4 grid grid-cols-6 gap-4">
        {' '}
        {/* Adjusted for typical trades columns */}
        <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
      </div>

      {/* Table Body */}
      <div className="divide-y divide-gray-200 bg-white">
        {Array(8)
          .fill(0)
          .map((_, i) => (
            <div
              key={i}
              className="py-3 px-4 grid grid-cols-6 gap-4 items-center" // Adjusted for typical trades columns
            >
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
              </div>
              <div className="flex flex-col space-y-1">
                <div className="h-4 w-28 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-3 w-16 bg-gray-100 rounded animate-pulse"></div>
              </div>
              <div className="h-4 w-full bg-gray-200 rounded animate-pulse"></div>
              <div className="flex flex-col space-y-1">
                <div className="h-4 w-16 bg-gray-200 rounded animate-pulse ml-auto"></div>
                <div className="h-2 w-full bg-gray-100 rounded animate-pulse"></div>
              </div>
              <div className="flex flex-col space-y-1">
                <div className="h-4 w-16 bg-gray-200 rounded animate-pulse ml-auto"></div>
                <div className="h-2 w-full bg-gray-100 rounded animate-pulse"></div>
              </div>
              <div className="flex flex-col space-y-1">
                <div className="h-4 w-16 bg-gray-200 rounded animate-pulse ml-auto"></div>
                <div className="h-2 w-full bg-gray-100 rounded animate-pulse"></div>
              </div>
            </div>
          ))}
      </div>

      {/* Table Footer */}
      <div className="border-t border-gray-200 bg-gray-50 py-3 px-4 flex justify-between items-center">
        <div className="h-8 w-32 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse"></div>
      </div>
    </div>
  );
};

interface Trader {
  trader_id: string;
  trader_name: string;
}

interface Market {
  event_id: string;
  event_title: string;
  event_slug?: string;
  enddate?: string;
  closed?: boolean; // Keep for market search consistency, though not directly used for filtering trades
}

interface TradesDashboardProps {
  activeTab: string;
}

export default function TradesDashboard({ activeTab }: TradesDashboardProps) {
  // Trades state
  const [tradesSorting, setTradesSorting] = useState<SortingState>([
    { id: 'trade_dttm', desc: true }
  ]);
  const [pageSize, setPageSize] = useState<number>(20);

  // Trader filter states
  const [showTraderTags, setShowTraderTags] = useState<boolean>(false);
  const [traderQuery, setTraderQuery] = useState<string>('');
  const [traderOptions, setTraderOptions] = useState<Trader[]>([]);
  const [selectedTraders, setSelectedTraders] = useState<Trader[]>([]);
  const [appliedTraderIds, setAppliedTraderIds] = useState<string[]>([]);
  const [loadingTraders, setLoadingTraders] = useState<boolean>(false);
  const [showTraderDropdown, setShowTraderDropdown] = useState<boolean>(false);
  const [traderSearchTimeout, setTraderSearchTimeout] =
    useState<NodeJS.Timeout | null>(null);

  // Market filter states
  const [marketQuery, setMarketQuery] = useState<string>('');
  const [marketOptions, setMarketOptions] = useState<Market[]>([]);
  const [selectedMarkets, setSelectedMarkets] = useState<Market[]>([]);
  const [appliedMarketIds, setAppliedMarketIds] = useState<string[]>([]);
  const [loadingMarkets, setLoadingMarkets] = useState<boolean>(false);
  const [showMarketDropdown, setShowMarketDropdown] = useState<boolean>(false);
  const [marketSearchTimeout, setMarketSearchTimeout] =
    useState<NodeJS.Timeout | null>(null);

  // Filter states
  const [areFiltersOpen, setAreFiltersOpen] = useState<boolean>(false);
  const [isFilterDirty, setIsFilterDirty] = useState<boolean>(false);

  // Range filter states for Trade Value (trade_value_usd or similar in API)
  const [valueRange, setValueRange] = useState<[number, number]>([0, 1000000]);
  const [tempValueRange, setTempValueRange] = useState<[number, number]>([
    0, 1000000
  ]);
  const [globalMinValue, setGlobalMinValue] = useState<number>(0); // Will be hardcoded
  const [globalMaxValue, setGlobalMaxValue] = useState<number>(1000000); // Will be hardcoded

  // Loading state for ranges
  const [loadingRanges, setLoadingRanges] = useState<boolean>(false); // Will be set to false

  // Side filter (BUY/SELL)
  const [sideFilter, setSideFilter] = useState<string[]>([]);
  const [appliedSideFilter, setAppliedSideFilter] = useState<string[]>([]);

  // Trader Tags filter states
  const [allTraderTags, setAllTraderTags] = useState<string[]>([]);
  const [selectedTraderTags, setSelectedTraderTags] = useState<string[]>([]);
  const [appliedTraderTags, setAppliedTraderTags] = useState<string[]>([]);
  const [loadingAllTraderTags, setLoadingAllTraderTags] =
    useState<boolean>(false);

  // Pagenation for API
    const [serverPage, setServerPage] = useState(1);
    const [totalResults, setTotalResults] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

  // Date Range filter states for Trade Date
  const [tradeDateRange, setTradeDateRange] = useState<
    [Date | null, Date | null]
  >([null, null]);
  const [appliedTradeDateRange, setAppliedTradeDateRange] = useState<
    [Date | null, Date | null]
  >([null, null]);

  // Use hooks from DataContext
  const { activityTradesQuery, traderTagsQuery, walletReady } =
    usePolymarketData();

  const {
    data: tagsData,
    isLoading: isLoadingTags,
    isError: isTagsError,
    error: tagsError
  } = traderTagsQuery();

  useEffect(() => {
    if (tagsData && tagsData.data) {
      setAllTraderTags(tagsData.data.map((item: { tag: string }) => item.tag));
    } else if (isTagsError) {
      console.error('Error fetching trader tags');
      setAllTraderTags([]);
    }
    setLoadingAllTraderTags(isLoadingTags);
  }, [tagsData, isLoadingTags, isTagsError]);

  // Handler for trader search (can be shared or duplicated)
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

  // Handler for market search (can be shared or duplicated)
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

  // Initialize ranges effect for trades
  useEffect(() => {
    // Hardcode global min/max values and initial range
    setGlobalMinValue(0);
    setGlobalMaxValue(1000000);
    setValueRange([0, 1000000]);
    setTempValueRange([0, 1000000]);
    setLoadingRanges(false); // Set loading to false as ranges are hardcoded
  }, []);

  // Prepare params for activityTradesQuery
  const tradesParams = useMemo(() => {
    const trader_ids =
      appliedTraderIds.length > 0 ? appliedTraderIds.join(',') : undefined;
    const event_ids =
      appliedMarketIds.length > 0 ? appliedMarketIds.join(',') : undefined;
    const min_value = valueRange[0];
    const max_value = valueRange[1];
    const side =
      appliedSideFilter.length > 0
        ? appliedSideFilter.map((s) => s.toLowerCase()).join(',')
        : undefined;
    const trader_tags_query =
      appliedTraderTags.length > 0 ? appliedTraderTags.join(',') : undefined;
    const start_date = appliedTradeDateRange[0]
      ? format(appliedTradeDateRange[0], 'yyyy-MM-dd')
      : undefined;
    const end_date = appliedTradeDateRange[1]
      ? format(appliedTradeDateRange[1], 'yyyy-MM-dd')
      : undefined;
    const sortBy = tradesSorting.length > 0 ? tradesSorting[0].id : undefined;
    const sortDesc =
      tradesSorting.length > 0 ? tradesSorting[0].desc : undefined;

    return {
      trader_id: trader_ids,
      event_id: event_ids,
      min_value,
      max_value,
      side,
      trader_tags: trader_tags_query,
      start_date,
      end_date,
      sortBy,
      sortDesc,
      limit: pageSize,
      offset: (serverPage - 1) * pageSize
    };
  }, [
    appliedTraderIds,
    appliedMarketIds,
    valueRange,
    appliedSideFilter,
    appliedTraderTags,
    appliedTradeDateRange,
    tradesSorting,
    serverPage,
    pageSize
  ]);

  // Fetch trades using the new query hook
  const {
    data: tradesData,
    isLoading: queryIsLoadingTrades,
    isError: tradesError
    // refetch: fetchTrades // Can be used to manually refetch if needed
  } = activityTradesQuery(
    tradesParams,
    !loadingRanges && activeTab === 'trades'
  ); // Enable when ranges are not loading AND tab is active
  
  const trades = useMemo(() => tradesData?.data || [], [tradesData]);

  // ADD THESE TWO useEffects HERE:
  useEffect(() => {
    if (tradesData) {
      setTotalResults(tradesData.total || 0);
      setTotalPages(tradesData.totalPages || 1);
    }
  }, [tradesData]);

  useEffect(() => {
    setServerPage(1);
  }, [appliedTraderIds, appliedMarketIds, valueRange, appliedSideFilter, appliedTraderTags, appliedTradeDateRange, tradesSorting, pageSize]);

  // Combined loading state
  const isLoading =
    (activeTab === 'trades' && (!walletReady || loadingRanges)) ||
    queryIsLoadingTrades;

  // Helper function to compare arrays
  const arraysEqual = (a: string[], b: string[]) => {
    if (a.length !== b.length) return false;
    const sortedA = [...a].sort();
    const sortedB = [...b].sort();
    return sortedA.every((item, index) => item === sortedB[index]);
  };

  const checkFilterDirty = useCallback(() => {
    const tradersDirty =
      selectedTraders.length !== appliedTraderIds.length ||
      !selectedTraders.every((t) => appliedTraderIds.includes(t.trader_id));
    const marketsDirty =
      selectedMarkets.length !== appliedMarketIds.length ||
      !selectedMarkets.every((m) => appliedMarketIds.includes(m.event_id));
    const valueRangeDirty =
      tempValueRange[0] !== valueRange[0] ||
      tempValueRange[1] !== valueRange[1];
    const sideFilterDirty = !arraysEqual(sideFilter, appliedSideFilter);
    const traderTagsDirty = !arraysEqual(selectedTraderTags, appliedTraderTags);
    const tradeDateRangeDirty =
      tradeDateRange[0]?.getTime() !== appliedTradeDateRange[0]?.getTime() ||
      tradeDateRange[1]?.getTime() !== appliedTradeDateRange[1]?.getTime();

    return (
      tradersDirty ||
      marketsDirty ||
      valueRangeDirty ||
      sideFilterDirty ||
      traderTagsDirty ||
      tradeDateRangeDirty // Added tradeDateRangeDirty to check
    );
  }, [
    selectedTraders,
    appliedTraderIds,
    selectedMarkets,
    appliedMarketIds,
    tempValueRange,
    valueRange,
    sideFilter,
    appliedSideFilter,
    selectedTraderTags,
    appliedTraderTags,
    tradeDateRange, // Added tradeDateRange dependency
    appliedTradeDateRange // Added appliedTradeDateRange dependency
  ]);

  useEffect(() => {
    setIsFilterDirty(checkFilterDirty());
  }, [
    selectedTraders,
    selectedMarkets,
    tempValueRange,
    sideFilter,
    selectedTraderTags,
    tradeDateRange, // Added tradeDateRange dependency
    checkFilterDirty
  ]);

  const applyFilters = () => {
    setAppliedTraderIds(selectedTraders.map((t) => t.trader_id));
    setAppliedMarketIds(selectedMarkets.map((m) => m.event_id));
    setValueRange(tempValueRange);
    setAppliedSideFilter(sideFilter);
    setAppliedTraderTags(selectedTraderTags);
    setAppliedTradeDateRange(tradeDateRange); // Apply tradeDateRange
    setAreFiltersOpen(false);
    setIsFilterDirty(false);
  };

  const clearFilters = () => {
    setSelectedTraders([]);
    setSelectedMarkets([]);
    setAppliedTraderIds([]);
    setAppliedMarketIds([]);
    setTraderQuery('');
    setMarketQuery('');
    setSideFilter([]);
    setAppliedSideFilter([]);
    setSelectedTraderTags([]);
    setAppliedTraderTags([]);
    setTradeDateRange([null, null]); // Clear tradeDateRange
    setAppliedTradeDateRange([null, null]); // Clear appliedTradeDateRange
    // Reset value range for trades to hardcoded values
    setValueRange([0, 1000000]);
    setTempValueRange([0, 1000000]);
    setIsFilterDirty(false);
  };

  const handleSideFilterChange = (sideValue: string) => {
    setSideFilter((prev) => {
      const isSelected = prev.includes(sideValue);
      const newSelection = isSelected
        ? prev.filter((s) => s !== sideValue)
        : [...prev, sideValue];
      // setIsFilterDirty is handled by useEffect
      return newSelection;
    });
  };

  const hasRangeFilters = useCallback(() => {
    // For trades, compare with hardcoded initial range
    return valueRange[0] !== 0 || valueRange[1] !== 1000000;
  }, [valueRange]);

  const hasDateFilters = useCallback(() => {
    return (
      appliedTradeDateRange[0] !== null || appliedTradeDateRange[1] !== null
    );
  }, [appliedTradeDateRange]);

  const hasFilters = useMemo(
    () =>
      appliedTraderIds.length > 0 ||
      appliedMarketIds.length > 0 ||
      appliedTraderTags.length > 0 ||
      appliedSideFilter.length > 0 ||
      hasRangeFilters() ||
      hasDateFilters(), // Added hasDateFilters to check
    [
      appliedTraderIds,
      appliedMarketIds,
      appliedTraderTags,
      appliedSideFilter,
      hasRangeFilters,
      hasDateFilters // Added hasDateFilters dependency
    ]
  );

  const columns = useMemo(
    () => TradesColumns({ showTraderTags }),
    [showTraderTags]
  );

  const isTraderSelected = (traderId: string) =>
    selectedTraders.some((t) => t.trader_id === traderId);
  const isMarketSelected = (marketId: string) =>
    selectedMarkets.some((m) => m.event_id === marketId);

  const removeTrader = (traderId: string) => {
    setSelectedTraders((prev) => {
      const newSelection = prev.filter((t) => t.trader_id !== traderId);
      // setIsFilterDirty is handled by useEffect
      return newSelection;
    });
  };

  const removeMarket = (marketId: string) => {
    setSelectedMarkets((prev) => {
      const newSelection = prev.filter((m) => m.event_id !== marketId);
      // setIsFilterDirty is handled by useEffect
      return newSelection;
    });
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (showTraderDropdown || showMarketDropdown) {
        // Removed showMarketStatusDropdown
        const target = event.target as HTMLElement;
        const isOutsideDropdown =
          !target.closest('.trader-dropdown') &&
          !target.closest('.market-dropdown');
        if (isOutsideDropdown) {
          setShowTraderDropdown(false);
          setShowMarketDropdown(false);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showTraderDropdown, showMarketDropdown]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  const toggleTraderSelection = (trader: Trader) => {
    setSelectedTraders((prev) => {
      const isSelected = prev.some((t) => t.trader_id === trader.trader_id);
      const newSelection = isSelected
        ? prev.filter((t) => t.trader_id !== trader.trader_id)
        : [...prev, trader];
      // setIsFilterDirty is handled by useEffect
      return newSelection;
    });
  };

  const toggleMarketSelection = (market: Market) => {
    setSelectedMarkets((prev) => {
      const isSelected = prev.some((m) => m.event_id === market.event_id);
      const newSelection = isSelected
        ? prev.filter((m) => m.event_id !== market.event_id)
        : [...prev, market];
      // setIsFilterDirty is handled by useEffect
      return newSelection;
    });
  };

  if (isLoading) {
    // Check combined loading state first
    return <LoadingTable />;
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
                    {(selectedTraders.length > 0 ||
                      selectedMarkets.length > 0 ||
                      sideFilter.length > 0 || // Added sideFilter here
                      selectedTraderTags.length > 0 ||
                      tradeDateRange[0] ||
                      tradeDateRange[1]) && ( // Added tradeDateRange check
                      <div className="pb-3 border-b border-gray-200">
                        <h3 className="font-medium text-sm mb-2 text-gray-700">
                          Selected Filters:
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedTraders.map((trader) => (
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
                          {selectedMarkets.map((market) => (
                            <div
                              key={market.event_id}
                              className="flex items-center gap-1 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs"
                            >
                              <span>📊 {market.event_title}</span>
                              <button
                                onClick={() => removeMarket(market.event_id)}
                                className="text-green-800 hover:text-green-900"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                          {/* Removed MarketStatus from Trades filters display */}
                          {sideFilter.map((side) => (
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
                          {selectedTraderTags.map((tag) => (
                            <div
                              key={tag}
                              className="flex items-center gap-1 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs"
                            >
                              <span>🏷️ {tag}</span>
                              <button
                                onClick={() => {
                                  setSelectedTraderTags((prev) =>
                                    prev.filter((t) => t !== tag)
                                  );
                                  // setIsFilterDirty handled by useEffect
                                }}
                                className="text-yellow-800 hover:text-yellow-900"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                          {/* Display selected date range */}
                          {(tradeDateRange[0] || tradeDateRange[1]) && (
                            <div className="flex items-center gap-1 bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs">
                              <span>
                                📅{' '}
                                {tradeDateRange[0] && tradeDateRange[1]
                                  ? `${format(tradeDateRange[0], 'MMM d, yy')} - ${format(tradeDateRange[1], 'MMM d, yy')}`
                                  : tradeDateRange[0]
                                    ? `After ${format(tradeDateRange[0], 'MMM d, yy')}`
                                    : `Before ${format(tradeDateRange[1]!, 'MMM d, yy')}`}
                              </span>
                              <button
                                onClick={() => setTradeDateRange([null, null])}
                                className="text-purple-800 hover:text-purple-900"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="trader-dropdown">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Traders
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-500" />
                          </div>
                          <input
                            type="text"
                            placeholder="Search traders..."
                            value={traderQuery}
                            onChange={(e) => handleTraderSearch(e.target.value)}
                            onFocus={() => {
                              setShowTraderDropdown(true);
                              setShowMarketDropdown(false);
                            }}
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
                                        'p-2 hover:bg-gray-50 cursor-pointer text-sm flex items-center',
                                        isTraderSelected(trader.trader_id) &&
                                          'bg-blue-50'
                                      )}
                                      onClick={() =>
                                        toggleTraderSelection(trader)
                                      }
                                    >
                                      <div
                                        className={cn(
                                          'w-4 h-4 mr-2 flex-shrink-0 border rounded',
                                          isTraderSelected(trader.trader_id)
                                            ? 'bg-[#191919] border-[#191919] flex items-center justify-center'
                                            : 'border-gray-300'
                                        )}
                                      >
                                        {isTraderSelected(trader.trader_id) && (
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
                                      {trader.trader_name}
                                    </div>
                                  ))
                                )}
                              </div>
                            )}
                        </div>
                      </div>
                      <div className="market-dropdown">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Markets
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-500" />
                          </div>
                          <input
                            type="text"
                            placeholder="Search markets..."
                            value={marketQuery}
                            onChange={(e) => handleMarketSearch(e.target.value)}
                            onFocus={() => {
                              setShowMarketDropdown(true);
                              setShowTraderDropdown(false);
                            }}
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
                                        <div className="flex flex-col">
                                          <div className="font-medium">
                                            {market.event_title}
                                          </div>
                                          {market.closed !== undefined && (
                                            <span
                                              className={`text-xs px-1.5 py-0.5 rounded-full mt-1 inline-block w-fit ${market.closed ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}
                                            >
                                              {market.closed
                                                ? 'Closed'
                                                : 'Active'}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))
                                )}
                              </div>
                            )}
                        </div>
                      </div>
                    </div>

                    {/* Container for Side, Trader Tags, and Date Range filters */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {/* Side filter for Trades tab */}
                      <div>
                        <h3 className="font-medium text-sm mb-2 text-gray-700">
                          Trade Side
                        </h3>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="side-buy"
                              checked={sideFilter.includes('BUY')}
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
                              checked={sideFilter.includes('SELL')}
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

                      {/* Trader Tags Filter */}
                      <div>
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Trader Tags
                        </h3>
                        {loadingAllTraderTags ? (
                          <div className="flex items-center space-x-2">
                            <Loader2 className="h-4 w-4 animate-spin text-[#191919]" />
                            <span className="text-sm text-gray-500">
                              Loading tags...
                            </span>
                          </div>
                        ) : (
                          <TagFilter
                            tags={allTraderTags}
                            selectedTags={selectedTraderTags}
                            onSelect={(tags) => {
                              setSelectedTraderTags(tags);
                            }}
                            className="w-full"
                            singleSelect={true}
                          />
                        )}
                      </div>
                    </div>

                    {/* Container for Date Range and Trade Value filters - side by side on desktop */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {/* Date Range Filter for Trade Date */}
                      <div>
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Trade Dates
                        </h3>
                        <DateRangeFilter
                          startDate={tradeDateRange[0]}
                          endDate={tradeDateRange[1]}
                          onSelect={(start, end) =>
                            setTradeDateRange([start, end])
                          }
                        />
                      </div>
                      {/* Range Filter for Trade Value */}
                      <div>
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Trade Value
                        </h3>
                        {loadingRanges ? (
                          <div className="flex justify-center py-4">
                            <Loader2 className="h-5 w-5 animate-spin text-[#191919]" />
                            <span className="ml-2 text-sm text-gray-500">
                              Loading filters...
                            </span>
                          </div>
                        ) : (
                          <RangeFilter
                            min={globalMinValue}
                            max={globalMaxValue}
                            currentRange={tempValueRange}
                            onRangeChange={setTempValueRange} // setIsFilterDirty is handled by useEffect
                            formatValue={formatCurrency}
                          />
                        )}
                      </div>
                    </div>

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

          <div className="flex items-center space-x-2">
            <Switch
              id="trader-tags-toggle-trades" // Unique ID for switch
              checked={showTraderTags}
              onCheckedChange={setShowTraderTags}
              aria-label="Toggle trader tags"
              className="data-[state=checked]:bg-[#191919]"
            />
            <Label
              htmlFor="trader-tags-toggle-trades"
              className="text-sm text-gray-700"
            >
              Show Trader Tags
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
            manualPagination={true}
            pageCount={Math.ceil(totalResults / pageSize) || 1}
            pagination={{ pageIndex: serverPage - 1, pageSize: pageSize }}
            onPaginationChange={(updater) => {
              const newPagination = typeof updater === 'function'
                ? updater({ pageIndex: serverPage - 1, pageSize: pageSize })
                : updater;
              setServerPage(newPagination.pageIndex + 1);
            }}
            pageSize={pageSize}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setServerPage(1);
            }}
          />
        <p className="text-xs text-gray-500 mt-3 italic">
            Showing {((serverPage - 1) * pageSize) + 1}–{Math.min(serverPage * pageSize, totalResults)} of {totalResults.toLocaleString()} trades.
          </p>
        </>
      ) : (
        <div className="text-gray-600 text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          {tradesError ? (
            <>
              <h3 className="text-lg font-semibold text-gray-800">
                Error Loading Trades
              </h3>
              <p className="mt-2">
                There was an issue retrieving the latest Polymarket trade data.
                This could be a temporary problem.
              </p>
              <p className="mt-1">
                This section is designed to display a comprehensive list of
                recent trades across all Polymarket markets.
              </p>
              <button
                onClick={() => window.location.reload()} // Or a more specific refetch if available
                className="mt-4 px-4 py-2 text-sm font-medium text-white bg-[#191919] rounded-lg hover:bg-[#191919]/90"
              >
                Try Again
              </button>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-gray-800">
                No Trade Data Available
              </h3>
              <p className="mt-2">
                Currently, there are no trades matching your filter criteria, or
                no recent trades have occurred.
              </p>
              <p className="mt-1">
                This section displays all recent trades on Polymarket. You can
                use the filters to narrow down your search.
              </p>
            </>
          )}
          {hasFilters && !tradesError && (
            <div className="mt-4">
              <button
                onClick={() => {
                  clearFilters();
                }}
                className="text-[#191919] hover:underline"
              >
                Clear all filters and show recent trades
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
