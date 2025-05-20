'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2, Filter, Search, FilterX, X } from 'lucide-react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { SortingState } from '@tanstack/react-table';
import { PositionsColumns, Position } from './PositionsColumns';
import { TradesColumns, Trade } from './TradesColumns';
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
const VALID_ACTIVITY_TABS = ['positions', 'trades'];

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

export default function Dashboard() {
  const router = useRouter();
  const pathname = usePathname();

  // Function to get tab from hash or default
  const getTabFromHash = () => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.substring(1);
      if (VALID_ACTIVITY_TABS.includes(hash)) {
        return hash;
      }
    }
    return 'positions'; // Default tab
  };

  const [activeTab, setActiveTab] = useState<string>('positions'); // Initialize with default

  // Positions state
  const [positions, setPositions] = useState<Position[]>([]);
  const [loadingPositions, setLoadingPositions] = useState<boolean>(false);
  const [positionsSorting, setPositionsSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);

  // Trades state
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loadingTrades, setLoadingTrades] = useState<boolean>(false);
  const [tradesSorting, setTradesSorting] = useState<SortingState>([
    { id: 'trade_dttm', desc: true }
  ]);

  const [pageSize, setPageSize] = useState<number>(20);

  // Add side filter for trades
  const [sideFilter, setSideFilter] = useState<string[]>([]);
  const [appliedSideFilter, setAppliedSideFilter] = useState<string[]>([]);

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

  // Add range filter states
  // For Value (current_value)
  const [valueRange, setValueRange] = useState<[number, number]>([0, 0]);
  const [tempValueRange, setTempValueRange] = useState<[number, number]>([
    0, 0
  ]);
  const [globalMinValue, setGlobalMinValue] = useState<number>(0);
  const [globalMaxValue, setGlobalMaxValue] = useState<number>(0);

  // For Overall PnL (overall_gain_usd)
  const [pnlRange, setPnlRange] = useState<[number, number]>([0, 0]);
  const [tempPnlRange, setTempPnlRange] = useState<[number, number]>([0, 0]);
  const [globalMinPnl, setGlobalMinPnl] = useState<number>(0);
  const [globalMaxPnl, setGlobalMaxPnl] = useState<number>(0);

  // Add loading state for ranges
  const [loadingRanges, setLoadingRanges] = useState<boolean>(true);

  // Add market status filter state
  const [marketStatuses, setMarketStatuses] = useState<string[]>(['Active']);
  const [appliedMarketStatuses, setAppliedMarketStatuses] = useState<string[]>([
    'Active'
  ]);

  // Add Trader Tags filter states
  const [allTraderTags, setAllTraderTags] = useState<string[]>([]);
  const [selectedTraderTags, setSelectedTraderTags] = useState<string[]>([]);
  const [appliedTraderTags, setAppliedTraderTags] = useState<string[]>([]);
  const [loadingAllTraderTags, setLoadingAllTraderTags] =
    useState<boolean>(false);
  const [showMarketStatusDropdown, setShowMarketStatusDropdown] =
    useState<boolean>(false);

  // Effect to set initial tab based on hash after mount
  useEffect(() => {
    setActiveTab(getTabFromHash());
  }, []); // Run only once after mount

  // Handler for trader search with basic debounce
  const handleTraderSearch = (query: string) => {
    setTraderQuery(query);

    // Clear any existing timeout
    if (traderSearchTimeout) {
      clearTimeout(traderSearchTimeout);
    }

    // Don't search if query is too short
    if (!query || query.length < 2) {
      setTraderOptions([]);
      setLoadingTraders(false);
      return;
    }

    // Set loading state
    setLoadingTraders(true);

    // Create new timeout for debouncing
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch('/api/traders-search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ query })
        });

        if (!response.ok) {
          throw new Error('Failed to fetch traders');
        }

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

  // Handler for market search with basic debounce
  const handleMarketSearch = (query: string) => {
    setMarketQuery(query);

    // Clear any existing timeout
    if (marketSearchTimeout) {
      clearTimeout(marketSearchTimeout);
    }

    // Don't search if query is too short
    if (!query || query.length < 2) {
      setMarketOptions([]);
      setLoadingMarkets(false);
      return;
    }

    // Set loading state
    setLoadingMarkets(true);

    // Create new timeout for debouncing
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch('/api/markets-search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ query })
        });

        if (!response.ok) {
          throw new Error('Failed to fetch markets');
        }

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

  // Initialize ranges effect
  useEffect(() => {
    async function fetchGlobalRanges() {
      setLoadingRanges(true);
      try {
        // Simple query to get min and max values for range filters from 1000 positions
        const result = await fetch('/api/activity-positions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        });

        if (!result.ok) throw new Error('Failed to fetch positions for ranges');
        const data = await result.json();

        // Calculate min/max values for all three ranges
        if (data.data && data.data.length > 0) {
          // Current Value ranges
          const values = data.data.map((pos: Position) => pos.current_value);
          const minValue = Math.floor(Math.min(...values));
          const maxValue = Math.ceil(Math.max(...values));
          setGlobalMinValue(minValue);
          setGlobalMaxValue(maxValue);

          // Set default min value to $10 for Trade Value
          const initialMinValue =
            activeTab === 'trades' ? Math.max(minValue, 10) : minValue;
          setValueRange([initialMinValue, maxValue]);
          setTempValueRange([initialMinValue, maxValue]);

          // PnL ranges
          const pnls = data.data.map((pos: Position) => pos.overall_gain_usd);
          const minPnl = Math.floor(Math.min(...pnls));
          const maxPnl = Math.ceil(Math.max(...pnls));
          setGlobalMinPnl(minPnl);
          setGlobalMaxPnl(maxPnl);
          setPnlRange([minPnl, maxPnl]);
          setTempPnlRange([minPnl, maxPnl]);
        }
      } catch (error) {
        console.error('Error fetching global ranges:', error);
      } finally {
        setLoadingRanges(false);
      }
    }

    fetchGlobalRanges();
  }, []);

  // Fetch unique trader tags
  useEffect(() => {
    async function fetchUniqueTraderTags() {
      setLoadingAllTraderTags(true);
      try {
        const response = await fetch('/api/traders-unique-tags'); // Assuming this endpoint exists and returns { data: [{tag: "tag1"}, ...] }
        if (!response.ok) {
          throw new Error('Failed to fetch unique trader tags');
        }
        const apiResponse = await response.json();
        if (apiResponse.data && Array.isArray(apiResponse.data)) {
          setAllTraderTags(
            apiResponse.data.map((item: { tag: string }) => item.tag)
          );
        } else {
          setAllTraderTags([]);
        }
      } catch (error) {
        console.error('Error fetching unique trader tags:', error);
        setAllTraderTags([]);
      } finally {
        setLoadingAllTraderTags(false);
      }
    }
    fetchUniqueTraderTags();
  }, []);

  // Modify fetchPositions to include the range filters
  const fetchPositions = useCallback(async () => {
    if (activeTab !== 'positions') return;

    setLoadingPositions(true);
    try {
      // Prepare trader_ids and event_ids as comma-separated strings if multiple are selected
      const trader_ids =
        appliedTraderIds.length > 0 ? appliedTraderIds.join(',') : undefined;
      const event_ids =
        appliedMarketIds.length > 0 ? appliedMarketIds.join(',') : undefined;

      // Include range filters
      const min_value =
        valueRange[0] !== globalMinValue ? valueRange[0] : undefined;
      const max_value =
        valueRange[1] !== globalMaxValue ? valueRange[1] : undefined;
      const min_pnl = pnlRange[0] !== globalMinPnl ? pnlRange[0] : undefined;
      const max_pnl = pnlRange[1] !== globalMaxPnl ? pnlRange[1] : undefined;

      // Include market status filter
      const market_status =
        appliedMarketStatuses.length > 0
          ? appliedMarketStatuses.join(',')
          : undefined;

      const response = await fetch('/api/activity-positions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          trader_id: trader_ids,
          event_id: event_ids,
          min_value,
          max_value,
          min_pnl,
          max_pnl,
          market_status
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch positions');
      }

      const data = await response.json();
      setPositions(data.data || []);
    } catch (error) {
      console.error('Error fetching positions:', error);
    } finally {
      setLoadingPositions(false);
    }
  }, [
    activeTab,
    appliedTraderIds,
    appliedMarketIds,
    valueRange,
    pnlRange,
    appliedMarketStatuses,
    globalMinValue,
    globalMaxValue,
    globalMinPnl,
    globalMaxPnl
  ]);

  // Function to fetch trades data
  const fetchTrades = useCallback(async () => {
    if (activeTab !== 'trades') return;

    setLoadingTrades(true);
    try {
      // Prepare trader_ids and event_ids as comma-separated strings if multiple are selected
      const trader_ids =
        appliedTraderIds.length > 0 ? appliedTraderIds.join(',') : undefined;
      const event_ids =
        appliedMarketIds.length > 0 ? appliedMarketIds.join(',') : undefined;

      // Include range filters
      const min_value =
        valueRange[0] !== globalMinValue ? Math.max(valueRange[0], 10) : 10; // Set min value to at least $10
      const max_value =
        valueRange[1] !== globalMaxValue ? valueRange[1] : undefined;

      // Market status filter not applicable for trades
      // We removed this as requested

      // Include side filter (BUY/SELL)
      const side =
        appliedSideFilter.length > 0 ? appliedSideFilter.join(',') : undefined;

      const response = await fetch('/api/activity-trades', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          trader_id: trader_ids,
          event_id: event_ids,
          min_value,
          max_value,
          side
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch trades');
      }

      const data = await response.json();
      setTrades(data.data || []);
    } catch (error) {
      console.error('Error fetching trades:', error);
    } finally {
      setLoadingTrades(false);
    }
  }, [
    activeTab,
    appliedTraderIds,
    appliedMarketIds,
    valueRange,
    appliedSideFilter,
    globalMinValue,
    globalMaxValue
  ]);

  // Fetch positions when active tab or applied filters change
  useEffect(() => {
    if (!loadingRanges) {
      // Gate initial fetch until ranges are loaded
      if (activeTab === 'positions') {
        fetchPositions();
      } else if (activeTab === 'trades') {
        fetchTrades();
      }
    }
  }, [
    activeTab,
    appliedTraderIds,
    appliedMarketIds,
    fetchPositions,
    fetchTrades,
    loadingRanges,
    appliedSideFilter
  ]); // Added loadingRanges

  // Handler to update state and URL hash
  const handleTabChange = (value: string) => {
    if (VALID_ACTIVITY_TABS.includes(value)) {
      setActiveTab(value);
      router.push(`${pathname}#${value}`, { scroll: false });
    }
  };

  // Modify applyFilters to include range filters
  const applyFilters = () => {
    setAppliedTraderIds(selectedTraders.map((t) => t.trader_id));
    setAppliedMarketIds(selectedMarkets.map((m) => m.event_id));
    setValueRange(tempValueRange);
    setPnlRange(tempPnlRange);
    setAppliedMarketStatuses(marketStatuses);
    setAppliedTraderTags(selectedTraderTags);
    setAppliedSideFilter(sideFilter);
    setAreFiltersOpen(false);
    setIsFilterDirty(false);
  };

  // Modify clearFilters to reset range filters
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
    setSideFilter([]);
    setAppliedSideFilter([]);

    // Reset range filters to global min/max
    setValueRange([globalMinValue, globalMaxValue]);
    setTempValueRange([globalMinValue, globalMaxValue]);
    setPnlRange([globalMinPnl, globalMaxPnl]);
    setTempPnlRange([globalMinPnl, globalMaxPnl]);

    setIsFilterDirty(false);
  };

  // Handle side filter changes (BUY/SELL)
  const handleSideFilterChange = (side: string) => {
    setSideFilter((prev) => {
      const isSelected = prev.includes(side);
      const newSelection = isSelected
        ? prev.filter((s) => s !== side)
        : [...prev, side];
      setIsFilterDirty(checkFilterDirty());
      return newSelection;
    });
  };

  // Check if range filters have been changed from defaults
  const hasRangeFilters = () => {
    return (
      valueRange[0] !== globalMinValue ||
      valueRange[1] !== globalMaxValue ||
      pnlRange[0] !== globalMinPnl ||
      pnlRange[1] !== globalMaxPnl ||
      appliedMarketStatuses.length > 0 ||
      appliedTraderTags.length > 0
    );
  };

  // Update isFilterDirty check when range filters change
  const checkFilterDirty = () => {
    // Check if current multi-select filters are different from applied filters
    const tradersDirty =
      selectedTraders.length !== appliedTraderIds.length ||
      !selectedTraders.every((t) => appliedTraderIds.includes(t.trader_id));

    const marketsDirty =
      selectedMarkets.length !== appliedMarketIds.length ||
      !selectedMarkets.every((m) => appliedMarketIds.includes(m.event_id));

    // Check if range filters are different from applied values
    const valueRangeDirty =
      tempValueRange[0] !== valueRange[0] ||
      tempValueRange[1] !== valueRange[1];

    const pnlRangeDirty =
      tempPnlRange[0] !== pnlRange[0] || tempPnlRange[1] !== pnlRange[1];

    // Check if market status filter is different from applied values
    const marketStatusDirty = !arraysEqualWithDefault(
      marketStatuses,
      appliedMarketStatuses,
      ['Active']
    );

    const traderTagsDirty = !arraysEqual(selectedTraderTags, appliedTraderTags);

    // Check if side filter is different from applied values
    const sideFilterDirty = !arraysEqual(sideFilter, appliedSideFilter);

    return (
      tradersDirty ||
      marketsDirty ||
      valueRangeDirty ||
      pnlRangeDirty ||
      marketStatusDirty ||
      traderTagsDirty ||
      sideFilterDirty
    );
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

    if (sortedA.length !== sortedB.length) return true; // يعتبر مختلفًا إذا كانت الأطوال مختلفة
    return !sortedA.every((item, index) => item === sortedB[index]);
  };

  // Handle market status filter change
  const handleMarketStatusChange = (status: string) => {
    setMarketStatuses((prev) => {
      const isSelected = prev.includes(status);
      const newSelection = isSelected
        ? prev.filter((s) => s !== status)
        : [...prev, status];
      setIsFilterDirty(checkFilterDirty());
      return newSelection;
    });
  };

  // Update hasFilters to include range filters
  const hasFilters =
    appliedTraderIds.length > 0 ||
    appliedMarketIds.length > 0 ||
    appliedTraderTags.length > 0 ||
    appliedSideFilter.length > 0 ||
    (appliedMarketStatuses.length === 1 && appliedMarketStatuses[0] === 'Active'
      ? false
      : appliedMarketStatuses.length > 0) || // Adjusted for default 'Active'
    hasRangeFilters();

  // Memoize the columns with trader tags option
  const columns = useMemo(
    () => PositionsColumns({ showTraderTags }),
    [showTraderTags]
  );

  // Check if a trader is selected
  const isTraderSelected = (traderId: string) => {
    return selectedTraders.some((t) => t.trader_id === traderId);
  };

  // Check if a market is selected
  const isMarketSelected = (marketId: string) => {
    return selectedMarkets.some((m) => m.event_id === marketId);
  };

  // Remove a trader from selection
  const removeTrader = (traderId: string) => {
    setSelectedTraders((prev) => {
      const newSelection = prev.filter((t) => t.trader_id !== traderId);
      setIsFilterDirty(true);
      return newSelection;
    });
  };

  // Remove a market from selection
  const removeMarket = (marketId: string) => {
    setSelectedMarkets((prev) => {
      const newSelection = prev.filter((m) => m.event_id !== marketId);
      setIsFilterDirty(true);
      return newSelection;
    });
  };

  // Handle click outside dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // Close dropdowns when clicking outside
      if (
        showTraderDropdown ||
        showMarketDropdown ||
        showMarketStatusDropdown
      ) {
        const target = event.target as HTMLElement;
        const isOutsideDropdown =
          !target.closest('.trader-dropdown') &&
          !target.closest('.market-dropdown') &&
          !target.closest('.market-status-dropdown');

        if (isOutsideDropdown) {
          setShowTraderDropdown(false);
          setShowMarketDropdown(false);
          setShowMarketStatusDropdown(false);
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showTraderDropdown, showMarketDropdown, showMarketStatusDropdown]);

  // Effects to update isFilterDirty when any range filter changes
  useEffect(() => {
    setIsFilterDirty(checkFilterDirty());
  }, [tempValueRange, tempPnlRange]);

  // Helper function to format currency values
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Update toggleTraderSelection and toggleMarketSelection to check if filters are dirty
  const toggleTraderSelection = (trader: Trader) => {
    setSelectedTraders((prev) => {
      const isSelected = prev.some((t) => t.trader_id === trader.trader_id);
      const newSelection = isSelected
        ? prev.filter((t) => t.trader_id !== trader.trader_id)
        : [...prev, trader];

      // Check if the new state is dirty compared to applied filters
      setIsFilterDirty(checkFilterDirty());
      return newSelection;
    });
  };

  const toggleMarketSelection = (market: Market) => {
    setSelectedMarkets((prev) => {
      const isSelected = prev.some((m) => m.event_id === market.event_id);
      const newSelection = isSelected
        ? prev.filter((m) => m.event_id !== market.event_id)
        : [...prev, market];

      // Check if the new state is dirty compared to applied filters
      setIsFilterDirty(checkFilterDirty());
      return newSelection;
    });
  };

  return (
    <div className="py-6">
      <Tabs
        value={activeTab}
        className="w-full"
        onValueChange={handleTabChange}
      >
        <div className="flex justify-start mb-6">
          <TabsList className="relative bg-white border border-gray-200">
            <TabsTrigger value="positions">Positions</TabsTrigger>
            <TabsTrigger value="trades">Trades</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="positions">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              {/* Filters accordion */}
              <div className="relative">
                <Accordion
                  type="single"
                  collapsible
                  value={areFiltersOpen ? 'filters' : undefined}
                  onValueChange={(value) =>
                    setAreFiltersOpen(value === 'filters')
                  }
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
                      <Filter className="h-4 w-4" />
                      <span>Filters</span>
                    </AccordionTrigger>
                    <AccordionContent className="w-[320px] sm:w-[600px] absolute z-50 mt-1 left-0">
                      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xl space-y-4">
                        {/* Selected items section */}
                        {(selectedTraders.length > 0 ||
                          selectedMarkets.length > 0 ||
                          marketStatuses.length > 0 ||
                          selectedTraderTags.length > 0) && (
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
                                    onClick={() =>
                                      removeTrader(trader.trader_id)
                                    }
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
                                    onClick={() =>
                                      removeMarket(market.event_id)
                                    }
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
                                    onClick={() =>
                                      handleMarketStatusChange(status)
                                    }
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
                                      setIsFilterDirty(checkFilterDirty());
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
                          {/* Trader filter dropdown */}
                          <div className="trader-dropdown">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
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
                                onChange={(e) =>
                                  handleTraderSearch(e.target.value)
                                }
                                onFocus={() => {
                                  setShowTraderDropdown(true);
                                  setShowMarketDropdown(false);
                                }}
                                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50"
                              />

                              {showTraderDropdown &&
                                (traderOptions.length > 0 ||
                                  loadingTraders) && (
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
                                            isTraderSelected(
                                              trader.trader_id
                                            ) && 'bg-blue-50'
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
                                          {trader.trader_name}
                                        </div>
                                      ))
                                    )}
                                  </div>
                                )}
                            </div>
                          </div>

                          {/* Market filter dropdown */}
                          <div className="market-dropdown">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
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
                                onChange={(e) =>
                                  handleMarketSearch(e.target.value)
                                }
                                onFocus={() => {
                                  setShowMarketDropdown(true);
                                  setShowTraderDropdown(false);
                                }}
                                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50"
                              />

                              {showMarketDropdown &&
                                (marketOptions.length > 0 ||
                                  loadingMarkets) && (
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
                                                isMarketSelected(
                                                  market.event_id
                                                )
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
                                                  className={`text-xs px-1.5 py-0.5 rounded-full mt-1 inline-block w-fit ${
                                                    market.closed
                                                      ? 'bg-red-100 text-red-800'
                                                      : 'bg-green-100 text-green-800'
                                                  }`}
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

                        {/* Market Status and Trader Tags Filters */}
                        <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Market Status Filter */}
                          <div className="market-status-dropdown">
                            <h3 className="font-medium text-xs mb-1 text-gray-700">
                              Market Status:
                            </h3>
                            <div className="relative">
                              <button
                                type="button"
                                onClick={() =>
                                  setShowMarketStatusDropdown(
                                    !showMarketStatusDropdown
                                  )
                                }
                                className="w-full flex items-center justify-between pl-3 pr-2 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50 bg-white text-gray-700"
                              >
                                <span className="truncate">
                                  {marketStatuses.length > 0
                                    ? marketStatuses
                                        .map((s) =>
                                          s === 'Active'
                                            ? 'Status: Active'
                                            : `Status: ${s}`
                                        )
                                        .join(', ')
                                    : 'Select status...'}
                                </span>
                                <Search className="h-4 w-4 text-gray-500" />
                              </button>
                              {showMarketStatusDropdown && (
                                <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                  {['Active', 'Closed'].map((status) => (
                                    <div
                                      key={status}
                                      className={cn(
                                        'p-2 hover:bg-gray-50 cursor-pointer text-sm flex items-center',
                                        marketStatuses.includes(status) &&
                                          'bg-blue-50'
                                      )}
                                      onClick={() =>
                                        handleMarketStatusChange(status)
                                      }
                                    >
                                      <div
                                        className={cn(
                                          'w-4 h-4 mr-2 flex-shrink-0 border rounded',
                                          marketStatuses.includes(status)
                                            ? 'bg-[#1652f0] border-[#1652f0] flex items-center justify-center'
                                            : 'border-gray-300'
                                        )}
                                      >
                                        {marketStatuses.includes(status) && (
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
                                      {status}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Trader Tags Filter */}
                          <div className="pt-0 sm:pt-0">
                            <h3 className="font-medium text-xs mb-1 text-gray-700">
                              Trader Tags:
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
                                  setIsFilterDirty(checkFilterDirty());
                                }}
                                className="w-full"
                                singleSelect={true}
                              />
                            )}
                          </div>
                        </div>

                        {/* Range Filters */}
                        <div className="pt-2">
                          {loadingRanges ? (
                            <div className="flex justify-center py-4">
                              <Loader2 className="h-5 w-5 animate-spin text-[#1652f0]" />
                              <span className="ml-2 text-sm text-gray-500">
                                Loading filters...
                              </span>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {/* Value Range Filter */}
                              <RangeFilter
                                min={globalMinValue}
                                max={globalMaxValue}
                                currentRange={tempValueRange}
                                onRangeChange={setTempValueRange}
                                title="Current Value"
                                formatValue={formatCurrency}
                              />

                              {/* Overall PnL Range Filter */}
                              <RangeFilter
                                min={globalMinPnl}
                                max={globalMaxPnl}
                                currentRange={tempPnlRange}
                                onRangeChange={setTempPnlRange}
                                title="Overall PnL"
                                formatValue={formatCurrency}
                              />
                            </div>
                          )}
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

              {/* Trader tags toggle switch */}
              <div className="flex items-center space-x-2">
                <Switch
                  id="trader-tags-toggle"
                  checked={showTraderTags}
                  onCheckedChange={setShowTraderTags}
                  aria-label="Toggle trader tags"
                  className="data-[state=checked]:bg-[#1652f0]"
                />
                <Label
                  htmlFor="trader-tags-toggle"
                  className="text-sm text-gray-700"
                >
                  Show Tags
                </Label>
              </div>
            </div>
          </div>

          {loadingPositions ? (
            <LoadingTable />
          ) : positions.length > 0 ? (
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
                Note: Only showing positions from markets created after January
                1, 2023.
              </p>
            </>
          ) : (
            <div className="text-gray-600 text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
              <p>No position data available.</p>
              {hasFilters && (
                <div className="mt-2">
                  <button
                    onClick={() => {
                      clearFilters();
                      fetchPositions();
                    }}
                    className="text-[#1652f0] hover:underline"
                  >
                    Clear all filters and show active markets
                  </button>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="trades">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              {/* Filters accordion */}
              <div className="relative">
                <Accordion
                  type="single"
                  collapsible
                  value={areFiltersOpen ? 'filters' : undefined}
                  onValueChange={(value) =>
                    setAreFiltersOpen(value === 'filters')
                  }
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
                      <Filter className="h-4 w-4" />
                      <span>Filters</span>
                    </AccordionTrigger>
                    <AccordionContent className="w-[320px] sm:w-[600px] absolute z-50 mt-1 left-0">
                      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xl space-y-4">
                        {/* Selected items section */}
                        {(selectedTraders.length > 0 ||
                          selectedMarkets.length > 0 ||
                          marketStatuses.length > 0 ||
                          selectedTraderTags.length > 0 ||
                          sideFilter.length > 0) && (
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
                                    onClick={() =>
                                      removeTrader(trader.trader_id)
                                    }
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
                                    onClick={() =>
                                      removeMarket(market.event_id)
                                    }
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
                                    onClick={() =>
                                      handleMarketStatusChange(status)
                                    }
                                    className="text-purple-800 hover:text-purple-900"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </div>
                              ))}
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
                                      setIsFilterDirty(checkFilterDirty());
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
                          {/* Trader filter dropdown */}
                          <div className="trader-dropdown">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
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
                                onChange={(e) =>
                                  handleTraderSearch(e.target.value)
                                }
                                onFocus={() => {
                                  setShowTraderDropdown(true);
                                  setShowMarketDropdown(false);
                                }}
                                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50"
                              />

                              {showTraderDropdown &&
                                (traderOptions.length > 0 ||
                                  loadingTraders) && (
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
                                            isTraderSelected(
                                              trader.trader_id
                                            ) && 'bg-blue-50'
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
                                          {trader.trader_name}
                                        </div>
                                      ))
                                    )}
                                  </div>
                                )}
                            </div>
                          </div>

                          {/* Market filter dropdown */}
                          <div className="market-dropdown">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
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
                                onChange={(e) =>
                                  handleMarketSearch(e.target.value)
                                }
                                onFocus={() => {
                                  setShowMarketDropdown(true);
                                  setShowTraderDropdown(false);
                                }}
                                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50"
                              />

                              {showMarketDropdown &&
                                (marketOptions.length > 0 ||
                                  loadingMarkets) && (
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
                                                isMarketSelected(
                                                  market.event_id
                                                )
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
                                                  className={`text-xs px-1.5 py-0.5 rounded-full mt-1 inline-block w-fit ${
                                                    market.closed
                                                      ? 'bg-red-100 text-red-800'
                                                      : 'bg-green-100 text-green-800'
                                                  }`}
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

                        {/* Side filter for Trades tab */}
                        <div className="pt-2">
                          <h3 className="font-medium text-xs mb-2 text-gray-700">
                            Trade Side:
                          </h3>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="side-buy"
                                checked={sideFilter.includes('BUY')}
                                onCheckedChange={() =>
                                  handleSideFilterChange('BUY')
                                }
                                className="data-[state=checked]:bg-[#1652f0]"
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
                                className="data-[state=checked]:bg-[#1652f0]"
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

                        {/* Range Filters */}
                        <div className="pt-2">
                          {loadingRanges ? (
                            <div className="flex justify-center py-4">
                              <Loader2 className="h-5 w-5 animate-spin text-[#1652f0]" />
                              <span className="ml-2 text-sm text-gray-500">
                                Loading filters...
                              </span>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {/* Value Range Filter */}
                              <RangeFilter
                                min={globalMinValue}
                                max={globalMaxValue}
                                currentRange={tempValueRange}
                                onRangeChange={setTempValueRange}
                                title={
                                  activeTab === 'positions'
                                    ? 'Current Value'
                                    : 'Trade Value'
                                }
                                formatValue={formatCurrency}
                              />

                              {activeTab === 'positions' && (
                                <RangeFilter
                                  min={globalMinPnl}
                                  max={globalMaxPnl}
                                  currentRange={tempPnlRange}
                                  onRangeChange={setTempPnlRange}
                                  title="Overall PnL"
                                  formatValue={formatCurrency}
                                />
                              )}
                            </div>
                          )}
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

              {/* Trader tags toggle switch */}
              <div className="flex items-center space-x-2">
                <Switch
                  id="trader-tags-toggle"
                  checked={showTraderTags}
                  onCheckedChange={setShowTraderTags}
                  aria-label="Toggle trader tags"
                  className="data-[state=checked]:bg-[#1652f0]"
                />
                <Label
                  htmlFor="trader-tags-toggle"
                  className="text-sm text-gray-700"
                >
                  Show Tags
                </Label>
              </div>
            </div>
          </div>

          {loadingTrades ? (
            <LoadingTable />
          ) : trades.length > 0 ? (
            <>
              <DataTable
                columns={TradesColumns({ showTraderTags })}
                data={trades}
                sorting={tradesSorting}
                onSortingChange={setTradesSorting}
                pageSize={pageSize}
                onPageSizeChange={setPageSize}
              />
              <p className="text-xs text-gray-500 mt-3 italic">
                Note: Only showing recent trades from markets created after
                January 1, 2023.
              </p>
            </>
          ) : (
            <div className="text-gray-600 text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
              <p>No trade data available.</p>
              {hasFilters && (
                <div className="mt-2">
                  <button
                    onClick={() => {
                      clearFilters();
                      fetchTrades();
                    }}
                    className="text-[#1652f0] hover:underline"
                  >
                    Clear all filters and show recent trades
                  </button>
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
