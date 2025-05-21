'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Loader2, Filter, Search, FilterX, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { SortingState } from '@tanstack/react-table';
import { PositionsColumns, Position } from './PositionsColumns';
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
import { Checkbox } from '@/components/ui/checkbox';
import { usePolymarketData } from '@/context/DataContext';

// Define hardcoded min/max values
const HARDCODED_MIN_VALUE = -100000000;
const HARDCODED_MAX_VALUE = 100000000;

// Loading skeleton for table rows
const LoadingTable = () => {
  return (
    <div className="overflow-hidden border border-gray-200 rounded-lg">
      {/* Table Header */}
      <div className="border-b border-gray-200 bg-gray-50 py-3 px-4 grid grid-cols-7 gap-4">
        <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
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
              className="py-3 px-4 grid grid-cols-7 gap-4 items-center"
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
  closed?: boolean;
}

interface PositionsDashboardProps {
  activeTab: string;
}

export default function PositionsDashboard({
  activeTab
}: PositionsDashboardProps) {
  // Positions state
  // const [positions, setPositions] = useState<Position[]>([]); // Will be replaced by query data
  // const [loadingPositions, setLoadingPositions] = useState<boolean>(true); // Will be replaced by query isLoading
  const [positionsSorting, setPositionsSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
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

  // Range filter states for Value (current_value)
  const [valueRange, setValueRange] = useState<[number, number]>([
    HARDCODED_MIN_VALUE,
    HARDCODED_MAX_VALUE
  ]);
  const [tempValueRange, setTempValueRange] = useState<[number, number]>([
    HARDCODED_MIN_VALUE,
    HARDCODED_MAX_VALUE
  ]);
  const [globalMinValue, setGlobalMinValue] =
    useState<number>(HARDCODED_MIN_VALUE);
  const [globalMaxValue, setGlobalMaxValue] =
    useState<number>(HARDCODED_MAX_VALUE);

  // Range filter states for Overall PnL (overall_gain_usd)
  const [pnlRange, setPnlRange] = useState<[number, number]>([
    HARDCODED_MIN_VALUE,
    HARDCODED_MAX_VALUE
  ]);
  const [tempPnlRange, setTempPnlRange] = useState<[number, number]>([
    HARDCODED_MIN_VALUE,
    HARDCODED_MAX_VALUE
  ]);
  const [globalMinPnl, setGlobalMinPnl] = useState<number>(HARDCODED_MIN_VALUE);
  const [globalMaxPnl, setGlobalMaxPnl] = useState<number>(HARDCODED_MAX_VALUE);

  // Market status filter state
  const [marketStatuses, setMarketStatuses] = useState<string[]>(['Active']);
  const [appliedMarketStatuses, setAppliedMarketStatuses] = useState<string[]>([
    'Active'
  ]);
  const [showMarketStatusDropdown, setShowMarketStatusDropdown] =
    useState<boolean>(false);

  // Trader Tags filter states
  const [allTraderTags, setAllTraderTags] = useState<string[]>([]);
  const [selectedTraderTags, setSelectedTraderTags] = useState<string[]>([]);
  const [appliedTraderTags, setAppliedTraderTags] = useState<string[]>([]);
  const [loadingAllTraderTags, setLoadingAllTraderTags] =
    useState<boolean>(false);

  // Use the new hook from DataContext
  const { activityPositionsQuery, uniqueTraderTagsQuery, privyReady } =
    usePolymarketData();

  // Fetch unique trader tags using the hook
  const {
    data: uniqueTagsData,
    isLoading: isLoadingUniqueTags,
    isError: isErrorUniqueTags
  } = uniqueTraderTagsQuery();

  useEffect(() => {
    if (uniqueTagsData && uniqueTagsData.data) {
      setAllTraderTags(
        uniqueTagsData.data.map((item: { tag: string }) => item.tag)
      );
    } else if (isErrorUniqueTags) {
      console.error('Error fetching unique trader tags');
      setAllTraderTags([]);
    }
    setLoadingAllTraderTags(isLoadingUniqueTags);
  }, [uniqueTagsData, isLoadingUniqueTags, isErrorUniqueTags]);

  // Prepare params for activityPositionsQuery
  const positionParams = useMemo(() => {
    const trader_ids =
      appliedTraderIds.length > 0 ? appliedTraderIds.join(',') : undefined;
    const event_ids =
      appliedMarketIds.length > 0 ? appliedMarketIds.join(',') : undefined;
    const min_value =
      valueRange[0] !== globalMinValue ? valueRange[0] : undefined;
    const max_value =
      valueRange[1] !== globalMaxValue ? valueRange[1] : undefined;
    const min_pnl = pnlRange[0] !== globalMinPnl ? pnlRange[0] : undefined;
    const max_pnl = pnlRange[1] !== globalMaxPnl ? pnlRange[1] : undefined;
    const market_status =
      appliedMarketStatuses.length > 0
        ? appliedMarketStatuses.join(',')
        : undefined;
    const trader_tags_query =
      appliedTraderTags.length > 0 ? appliedTraderTags.join(',') : undefined;

    const sortBy =
      positionsSorting.length > 0 ? positionsSorting[0].id : undefined;
    const sortDesc =
      positionsSorting.length > 0 ? positionsSorting[0].desc : undefined;

    return {
      trader_id: trader_ids,
      event_id: event_ids,
      min_value,
      max_value,
      min_pnl,
      max_pnl,
      market_status,
      trader_tags: trader_tags_query,
      sortBy,
      sortDesc
    };
  }, [
    appliedTraderIds,
    appliedMarketIds,
    valueRange,
    pnlRange,
    appliedMarketStatuses,
    appliedTraderTags,
    positionsSorting,
    globalMinValue,
    globalMaxValue,
    globalMinPnl,
    globalMaxPnl
  ]);

  // Fetch positions using the new query hook
  const {
    data: positionsData,
    isLoading: queryIsLoadingPositions,
    isError: positionsError
    // refetch: fetchPositions // Can be used to manually refetch if needed
  } = activityPositionsQuery(positionParams, activeTab === 'positions'); // enable the query only if tab is active

  const positions = useMemo(() => positionsData?.data || [], [positionsData]);

  // Combined loading state
  const isLoading =
    (activeTab === 'positions' && !privyReady) || queryIsLoadingPositions;

  // Handler for trader search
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

  // Handler for market search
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

  // Helper function to compare arrays
  const arraysEqual = (a: string[], b: string[]) => {
    if (a.length !== b.length) return false;
    const sortedA = [...a].sort();
    const sortedB = [...b].sort();
    return sortedA.every((item, index) => item === sortedB[index]);
  };

  // Helper function to compare arrays with a default value consideration for market status
  const arraysEqualWithDefault = (
    a: string[],
    b: string[],
    defaultValue: string[]
  ) => {
    const sortedA = [...a].sort();
    const sortedB = [...b].sort();

    if (
      sortedA.length === 0 &&
      sortedB.length === defaultValue.length &&
      defaultValue.every((val) => sortedB.includes(val))
    )
      return false;
    if (
      sortedB.length === 0 &&
      sortedA.length === defaultValue.length &&
      defaultValue.every((val) => sortedA.includes(val))
    )
      return false;

    if (sortedA.length !== sortedB.length) return true;
    return !sortedA.every((item, index) => item === sortedB[index]);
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
    const pnlRangeDirty =
      tempPnlRange[0] !== pnlRange[0] || tempPnlRange[1] !== pnlRange[1];
    const marketStatusDirty = !arraysEqualWithDefault(
      marketStatuses,
      appliedMarketStatuses,
      ['Active']
    );
    const traderTagsDirty = !arraysEqual(selectedTraderTags, appliedTraderTags);

    return (
      tradersDirty ||
      marketsDirty ||
      valueRangeDirty ||
      pnlRangeDirty ||
      marketStatusDirty ||
      traderTagsDirty
    );
  }, [
    selectedTraders,
    appliedTraderIds,
    selectedMarkets,
    appliedMarketIds,
    tempValueRange,
    valueRange,
    tempPnlRange,
    pnlRange,
    marketStatuses,
    appliedMarketStatuses,
    selectedTraderTags,
    appliedTraderTags
  ]);

  useEffect(() => {
    setIsFilterDirty(checkFilterDirty());
  }, [
    selectedTraders,
    selectedMarkets,
    tempValueRange,
    tempPnlRange,
    marketStatuses,
    selectedTraderTags,
    checkFilterDirty
  ]);

  const applyFilters = () => {
    setAppliedTraderIds(selectedTraders.map((t) => t.trader_id));
    setAppliedMarketIds(selectedMarkets.map((m) => m.event_id));
    setValueRange(tempValueRange);
    setPnlRange(tempPnlRange);
    setAppliedMarketStatuses(marketStatuses);
    setAppliedTraderTags(selectedTraderTags);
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
    setMarketStatuses(['Active']);
    setAppliedMarketStatuses(['Active']);
    setSelectedTraderTags([]);
    setAppliedTraderTags([]);
    setValueRange([HARDCODED_MIN_VALUE, HARDCODED_MAX_VALUE]);
    setTempValueRange([HARDCODED_MIN_VALUE, HARDCODED_MAX_VALUE]);
    setPnlRange([HARDCODED_MIN_VALUE, HARDCODED_MAX_VALUE]);
    setTempPnlRange([HARDCODED_MIN_VALUE, HARDCODED_MAX_VALUE]);
    setIsFilterDirty(false);
  };

  const handleMarketStatusChange = (status: string) => {
    setMarketStatuses((prev) => {
      const isSelected = prev.includes(status);
      const newSelection = isSelected
        ? prev.filter((s) => s !== status)
        : [...prev, status];
      // setIsFilterDirty is handled by useEffect watching marketStatuses
      return newSelection;
    });
  };

  const hasRangeFilters = useCallback(() => {
    return (
      valueRange[0] !== globalMinValue ||
      valueRange[1] !== globalMaxValue ||
      pnlRange[0] !== globalMinPnl ||
      pnlRange[1] !== globalMaxPnl
    );
  }, [
    valueRange,
    globalMinValue,
    globalMaxValue,
    pnlRange,
    globalMinPnl,
    globalMaxPnl
  ]);

  const hasFilters = useMemo(
    () =>
      appliedTraderIds.length > 0 ||
      appliedMarketIds.length > 0 ||
      appliedTraderTags.length > 0 ||
      (appliedMarketStatuses.length === 1 &&
      appliedMarketStatuses[0] === 'Active'
        ? false
        : appliedMarketStatuses.length > 0) ||
      hasRangeFilters(),
    [
      appliedTraderIds,
      appliedMarketIds,
      appliedTraderTags,
      appliedMarketStatuses,
      hasRangeFilters
    ]
  );

  const columns = useMemo(
    () => PositionsColumns({ showTraderTags }),
    [showTraderTags]
  );

  const isTraderSelected = (traderId: string) =>
    selectedTraders.some((t) => t.trader_id === traderId);
  const isMarketSelected = (marketId: string) =>
    selectedMarkets.some((m) => m.event_id === marketId);

  const removeTrader = (traderId: string) => {
    setSelectedTraders((prev) => {
      const newSelection = prev.filter((t) => t.trader_id !== traderId);
      // setIsFilterDirty is handled by useEffect watching selectedTraders
      return newSelection;
    });
  };

  const removeMarket = (marketId: string) => {
    setSelectedMarkets((prev) => {
      const newSelection = prev.filter((m) => m.event_id !== marketId);
      // setIsFilterDirty is handled by useEffect watching selectedMarkets
      return newSelection;
    });
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (showTraderDropdown || showMarketDropdown) {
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
      // setIsFilterDirty is handled by useEffect watching selectedTraders
      return newSelection;
    });
  };

  const toggleMarketSelection = (market: Market) => {
    setSelectedMarkets((prev) => {
      const isSelected = prev.some((m) => m.event_id === market.event_id);
      const newSelection = isSelected
        ? prev.filter((m) => m.event_id !== market.event_id)
        : [...prev, market];
      // setIsFilterDirty is handled by useEffect watching selectedMarkets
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
                    'focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50',
                    hasFilters && 'text-[#1652f0]'
                  )}
                >
                  <Filter className="h-4 w-4 !rotate-0" />
                  <span>Filters</span>
                </AccordionTrigger>
                <AccordionContent className="w-[320px] sm:w-[600px] absolute z-50 mt-1 left-0">
                  <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xl space-y-4">
                    {(selectedTraders.length > 0 ||
                      selectedMarkets.length > 0 ||
                      marketStatuses.length > 0 ||
                      selectedTraderTags.length > 0) && (
                      <div className="pb-3 border-b border-gray-200">
                        <h3 className="font-medium text-sm mb-2 text-gray-700">
                          Selected Filters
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
                          {marketStatuses.map((status) => (
                            <div
                              key={status}
                              className="flex items-center gap-1 bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs"
                            >
                              <span>
                                🔍{' '}
                                {status === 'Active'
                                  ? 'Status: Active'
                                  : `Status: ${status}`}
                              </span>
                              <button
                                onClick={() => handleMarketStatusChange(status)}
                                className="text-purple-800 hover:text-purple-900"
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
                                  // setIsFilterDirty is handled by useEffect
                                }}
                                className="text-yellow-800 hover:text-yellow-900"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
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
                            className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50"
                          />
                          {showTraderDropdown &&
                            (traderOptions.length > 0 || loadingTraders) && (
                              <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {loadingTraders ? (
                                  <div className="p-3 flex items-center justify-center">
                                    <Loader2 className="h-5 w-5 animate-spin text-[#1652f0]" />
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
                                            ? 'bg-[#1652f0] border-[#1652f0] flex items-center justify-center'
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
                            className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50"
                          />
                          {showMarketDropdown &&
                            (marketOptions.length > 0 || loadingMarkets) && (
                              <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {loadingMarkets ? (
                                  <div className="p-3 flex items-center justify-center">
                                    <Loader2 className="h-5 w-5 animate-spin text-[#1652f0]" />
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
                                              ? 'bg-[#1652f0] border-[#1652f0] flex items-center justify-center'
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

                    <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Market Status
                        </h3>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="status-active"
                              checked={marketStatuses.includes('Active')}
                              onCheckedChange={() =>
                                handleMarketStatusChange('Active')
                              }
                              className="data-[state=checked]:bg-[#1652f0]"
                            />
                            <label
                              htmlFor="status-active"
                              className="text-sm text-gray-700 cursor-pointer"
                            >
                              Active
                            </label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="status-closed"
                              checked={marketStatuses.includes('Closed')}
                              onCheckedChange={() =>
                                handleMarketStatusChange('Closed')
                              }
                              className="data-[state=checked]:bg-[#1652f0]"
                            />
                            <label
                              htmlFor="status-closed"
                              className="text-sm text-gray-700 cursor-pointer"
                            >
                              Closed
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="pt-0 sm:pt-0">
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Trader Tags
                        </h3>
                        {loadingAllTraderTags ? (
                          <div className="flex items-center space-x-2">
                            <Loader2 className="h-4 w-4 animate-spin text-[#1652f0]" />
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
                              // setIsFilterDirty is handled by useEffect
                            }}
                            className="w-full"
                            singleSelect={true} // Assuming single select for trader tags as per existing UI
                          />
                        )}
                      </div>
                    </div>

                    <div className="pt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <RangeFilter
                          min={globalMinValue}
                          max={globalMaxValue}
                          currentRange={tempValueRange}
                          onRangeChange={setTempValueRange} // setIsFilterDirty is handled by useEffect
                          title="Current Value"
                          formatValue={formatCurrency}
                        />
                        <RangeFilter
                          min={globalMinPnl}
                          max={globalMaxPnl}
                          currentRange={tempPnlRange}
                          onRangeChange={setTempPnlRange} // setIsFilterDirty is handled by useEffect
                          title="Overall PnL"
                          formatValue={formatCurrency}
                        />
                      </div>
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
                          'px-3 py-2 text-sm text-white bg-[#1652f0] rounded-lg flex-1 flex items-center justify-center gap-1',
                          isFilterDirty
                            ? 'hover:bg-[#1652f0]/90'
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

          <div className="flex items-center space-x-2">
            <Switch
              id="trader-tags-toggle-positions" // Unique ID for switch
              checked={showTraderTags}
              onCheckedChange={setShowTraderTags}
              aria-label="Toggle trader tags"
              className="data-[state=checked]:bg-[#1652f0]"
            />
            <Label
              htmlFor="trader-tags-toggle-positions"
              className="text-sm text-gray-700"
            >
              Show Trader Tags
            </Label>
          </div>
        </div>
      </div>

      {positions.length > 0 ? (
        <>
          <DataTable
            columns={columns}
            data={positions}
            sorting={positionsSorting}
            onSortingChange={setPositionsSorting}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
          />
          <p className="text-xs text-gray-500 mt-3 italic">
            Note: Showing a limit of 1,000 positions.
          </p>
        </>
      ) : (
        <div className="text-gray-600 text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p>
            {positionsError
              ? 'Error loading positions. Please try again.'
              : 'No position data available.'}
          </p>
          {hasFilters && !positionsError && (
            <div className="mt-2">
              <button
                onClick={() => {
                  clearFilters();
                  // fetchPositions will be called by useEffect dependency change
                  // fetchPositions(); // No longer needed, query will refetch based on params
                }}
                className="text-[#1652f0] hover:underline"
              >
                Clear all filters and show active markets
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
