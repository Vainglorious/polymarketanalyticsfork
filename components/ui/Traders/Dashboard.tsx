'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Loader2,
  Filter,
  X,
  Save,
  Check,
  Trash,
  AlertCircle,
  ExternalLink,
  FilterX
} from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from './DashboardColumns';
import { CategoryLeaderboardColumns } from './CategoryLeaderboardColumns';
import { usePolymarketData } from '@/context/DataContext';
import RangeFilter from '../Filters/RangeFilter';
import { motion, AnimatePresence } from 'framer-motion';
import { usePrivy } from '@privy-io/react-auth';
import { toast } from '@/components/ui/Toasts/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { SavedTraderView } from '@/utils/types';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '@/components/ui/accordion';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';
import TagFilter from '../Filters/TagFilter';
import CategorySelector from '../Filters/CategorySelector';
import Link from 'next/link';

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

interface MarketViewToastProps {
  state: 'initial' | 'naming' | 'loading' | 'success';
  onSave?: (viewName: string) => void;
  onCancel?: () => void;
}

function MarketViewToast({
  state = 'initial',
  onSave,
  onCancel
}: MarketViewToastProps) {
  const [viewName, setViewName] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (state === 'naming' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [state]);

  const handleSave = () => {
    if (onSave && viewName.trim()) {
      onSave(viewName);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      if (onCancel) onCancel();
    }
  };

  return (
    <motion.div
      className="h-9 bg-[#1652f0] rounded-md shadow-sm flex items-center justify-center px-2 min-w-[140px]"
      initial={false}
      animate={{ width: state === 'naming' ? '310px' : '140px' }}
      transition={{ duration: 0.2 }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={state}
          className="flex items-center justify-center gap-2 w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {state === 'loading' && (
            <>
              <div className="animate-spin w-4 h-4">
                <Loader2 className="w-4 h-4 text-white" />
              </div>
              <div className="text-white text-sm">Saving...</div>
            </>
          )}
          {state === 'success' && (
            <>
              <Check className="w-4 h-4 text-white" />
              <div className="text-white text-sm">Saved</div>
            </>
          )}
          {state === 'initial' && (
            <>
              <Save className="w-4 h-4 text-white" />
              <div className="text-white text-sm">Save View</div>
            </>
          )}
          {state === 'naming' && (
            <>
              <input
                ref={inputRef}
                type="text"
                value={viewName}
                onChange={(e) => setViewName(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="View name"
                className="bg-transparent text-white text-sm w-48 focus:outline-none placeholder:text-white/70 border border-white/20 rounded-md px-2 py-1"
              />
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {state === 'naming' && (
        <div className="flex items-center gap-2 ml-2">
          <button
            onClick={onCancel}
            className="p-1 rounded-md hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
          <button
            onClick={handleSave}
            disabled={!viewName.trim()}
            className="h-7 px-2 bg-white rounded-md shadow-sm inline-flex items-center justify-center cursor-pointer hover:bg-gray-100 active:bg-gray-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-[#1652f0] text-sm font-medium">Save</div>
          </button>
        </div>
      )}
    </motion.div>
  );
}

export function Dashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const {
    traderPnlQuery,
    saveTraderView,
    deleteTraderView,
    savedTraderViewsQuery,
    overallStatsQuery,
    tradersByTagQuery,
    availableTraderTagsQuery
  } = usePolymarketData();
  const { authenticated, login } = usePrivy();
  const [showDialog, setShowDialog] = React.useState(false);
  const [toastState, setToastState] = useState<
    'initial' | 'naming' | 'loading' | 'success'
  >('initial');
  const { data: savedViews = [], isLoading: isSavedViewsLoading } =
    savedTraderViewsQuery(true);

  // Keep track of whether URL parameters were explicitly set
  const hasExplicitUrlParams = useRef(false);
  // Add this to track active view
  const isViewSelected = useRef(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [traderPnlSorting, setTraderPnlSorting] = useState<SortingState>([
    { id: 'overall_gain', desc: true }
  ]);
  const [pageSize, setPageSize] = useState<number>(
    Number(searchParams.get('pageSize')) || 100
  );

  // Custom handlers that update state AND the URL
  const handleSortingChange = (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState)
  ) => {
    // Handle both direct values and updater functions
    const newSorting =
      typeof updaterOrValue === 'function'
        ? updaterOrValue(traderPnlSorting)
        : updaterOrValue;

    setTraderPnlSorting(newSorting);
    hasExplicitUrlParams.current = true;

    if (newSorting.length > 0 && typeof window !== 'undefined') {
      const currentHash = window.location.hash;
      const params = new URLSearchParams(searchParams.toString());
      params.set('sortBy', newSorting[0].id);
      params.set('sortDesc', newSorting[0].desc.toString());
      router.push(`/traders?${params.toString()}${currentHash}`, {
        scroll: false
      });
    }
  };

  const handlePageSizeChange = (
    newSize: number | ((oldSize: number) => number)
  ) => {
    // Handle both direct values and updater functions
    const newPageSize =
      typeof newSize === 'function' ? newSize(pageSize) : newSize;

    setPageSize(newPageSize);
    hasExplicitUrlParams.current = true;

    if (typeof window !== 'undefined') {
      const currentHash = window.location.hash;
      const params = new URLSearchParams(searchParams.toString());
      params.set('pageSize', newPageSize.toString());
      router.push(`/traders?${params.toString()}${currentHash}`, {
        scroll: false
      });
    }
  };

  // Initialize ranges with global min/max values
  const [pnlRange, setPnlRange] = useState<[number, number]>([0, 0]);
  const [activePositionsRange, setActivePositionsRange] = useState<
    [number, number]
  >([0, 0]);
  const [totalWinsRange, setTotalWinsRange] = useState<[number, number]>([
    0, 0
  ]);
  const [totalLossesRange, setTotalLossesRange] = useState<[number, number]>([
    0, 0
  ]);
  const [winRateRange, setWinRateRange] = useState<[number, number]>([0, 0]);
  const [currentValueRange, setCurrentValueRange] = useState<[number, number]>([
    0, 0
  ]);
  const [totalPositionsRange, setTotalPositionsRange] = useState<
    [number, number]
  >([0, 0]);

  const {
    data: traderPnlData,
    isLoading: isLoadingTraderPnl,
    isError,
    error
  } = traderPnlQuery(
    searchQuery,
    traderPnlSorting[0],
    pnlRange,
    activePositionsRange,
    totalWinsRange,
    totalLossesRange,
    winRateRange,
    currentValueRange,
    totalPositionsRange
  );

  // Fetch global min/max values
  const [globalMinPnL, setGlobalMinPnL] = useState<number>(0);
  const [globalMaxPnL, setGlobalMaxPnL] = useState<number>(0);
  const [globalMinActivePositions, setGlobalMinActivePositions] =
    useState<number>(0);
  const [globalMaxActivePositions, setGlobalMaxActivePositions] =
    useState<number>(0);
  const [globalMinWinAmount, setGlobalMinWinAmount] = useState<number>(0);
  const [globalMaxWinAmount, setGlobalMaxWinAmount] = useState<number>(0);
  const [globalMinLossAmount, setGlobalMinLossAmount] = useState<number>(0);
  const [globalMaxLossAmount, setGlobalMaxLossAmount] = useState<number>(0);
  const [globalMinWinRate, setGlobalMinWinRate] = useState<number>(0);
  const [globalMaxWinRate, setGlobalMaxWinRate] = useState<number>(0);
  const [globalMinCurrentValue, setGlobalMinCurrentValue] = useState<number>(0);
  const [globalMaxCurrentValue, setGlobalMaxCurrentValue] = useState<number>(0);
  const [globalMinTotalPositions, setGlobalMinTotalPositions] =
    useState<number>(0);
  const [globalMaxTotalPositions, setGlobalMaxTotalPositions] =
    useState<number>(0);
  const [isLoadingGlobalRange, setIsLoadingGlobalRange] = useState(true);

  useEffect(() => {
    const fetchGlobalRange = async () => {
      try {
        const response = await fetch('/api/traders-dashboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            getGlobalRange: true
          })
        });

        if (!response.ok) throw new Error('Failed to fetch global range');
        const data = await response.json();
        setGlobalMinPnL(data.minPnL);
        setGlobalMaxPnL(data.maxPnL);
        setGlobalMinActivePositions(data.minActivePositions);
        setGlobalMaxActivePositions(data.maxActivePositions);
        setGlobalMinWinAmount(data.minWinAmount);
        setGlobalMaxWinAmount(data.maxWinAmount);
        setGlobalMinLossAmount(data.minLossAmount);
        setGlobalMaxLossAmount(data.maxLossAmount);
        setGlobalMinWinRate(data.minWinRate);
        setGlobalMaxWinRate(data.maxWinRate);
        setGlobalMinCurrentValue(data.minCurrentValue);
        setGlobalMaxCurrentValue(data.maxCurrentValue);
        setGlobalMinTotalPositions(data.minTotalPositions);
        setGlobalMaxTotalPositions(data.maxTotalPositions);
      } catch (error) {
        console.error('Error fetching global range:', error);
      } finally {
        setIsLoadingGlobalRange(false);
      }
    };

    fetchGlobalRange();
  }, []);

  useEffect(() => {
    if (!isLoadingGlobalRange) {
      setPnlRange([globalMinPnL, globalMaxPnL]);
      setActivePositionsRange([
        globalMinActivePositions,
        globalMaxActivePositions
      ]);
      setTotalWinsRange([globalMinWinAmount, globalMaxWinAmount]);
      setTotalLossesRange([globalMinLossAmount, globalMaxLossAmount]);
      setWinRateRange([globalMinWinRate, globalMaxWinRate]);
      setCurrentValueRange([globalMinCurrentValue, globalMaxCurrentValue]);
      setTotalPositionsRange([
        globalMinTotalPositions,
        globalMaxTotalPositions
      ]);
    }
  }, [
    isLoadingGlobalRange,
    globalMinPnL,
    globalMaxPnL,
    globalMinActivePositions,
    globalMaxActivePositions,
    globalMinWinAmount,
    globalMaxWinAmount,
    globalMinLossAmount,
    globalMaxLossAmount,
    globalMinWinRate,
    globalMaxWinRate,
    globalMinCurrentValue,
    globalMaxCurrentValue,
    globalMinTotalPositions,
    globalMaxTotalPositions
  ]);

  // Combined filter state
  const [isFiltering, setIsFiltering] = useState(false);
  const [tempPnlRange, setTempPnlRange] = useState<[number, number]>([0, 0]);
  const [tempActivePositionsRange, setTempActivePositionsRange] = useState<
    [number, number]
  >([0, 0]);
  const [tempTotalWinsRange, setTempTotalWinsRange] = useState<
    [number, number]
  >([0, 0]);
  const [tempTotalLossesRange, setTempTotalLossesRange] = useState<
    [number, number]
  >([0, 0]);
  const [tempWinRateRange, setTempWinRateRange] = useState<[number, number]>([
    0, 0
  ]);
  const [tempCurrentValueRange, setTempCurrentValueRange] = useState<
    [number, number]
  >([0, 0]);
  const [tempTotalPositionsRange, setTempTotalPositionsRange] = useState<
    [number, number]
  >([0, 0]);
  const [tempInputValue, setTempInputValue] = useState('');

  // Update tempInputValue when searchQuery changes
  useEffect(() => {
    setTempInputValue(searchQuery);
  }, [searchQuery]);

  // Update temp values when global range is loaded
  useEffect(() => {
    if (!isLoadingGlobalRange) {
      setTempPnlRange([globalMinPnL, globalMaxPnL]);
      setTempActivePositionsRange([
        globalMinActivePositions,
        globalMaxActivePositions
      ]);
      setTempTotalWinsRange([globalMinWinAmount, globalMaxWinAmount]);
      setTempTotalLossesRange([globalMinLossAmount, globalMaxLossAmount]);
      setTempWinRateRange([globalMinWinRate, globalMaxWinRate]);
      setTempCurrentValueRange([globalMinCurrentValue, globalMaxCurrentValue]);
      setTempTotalPositionsRange([
        globalMinTotalPositions,
        globalMaxTotalPositions
      ]);
    }
  }, [
    isLoadingGlobalRange,
    globalMinPnL,
    globalMaxPnL,
    globalMinActivePositions,
    globalMaxActivePositions,
    globalMinWinAmount,
    globalMaxWinAmount,
    globalMinLossAmount,
    globalMaxLossAmount,
    globalMinWinRate,
    globalMaxWinRate,
    globalMinCurrentValue,
    globalMaxCurrentValue,
    globalMinTotalPositions,
    globalMaxTotalPositions
  ]);

  // Add back the URL parameter handling functionality for saved views
  useEffect(() => {
    // Only process URL parameters if:
    // 1. Global ranges are loaded
    // 2. The URL has a 'view' parameter or has explicit parameters
    if (
      !isLoadingGlobalRange &&
      (searchParams.has('view') || hasExplicitUrlParams.current)
    ) {
      isViewSelected.current = searchParams.has('view');

      // Get all parameters from URL
      const search = searchParams.get('search') || '';
      const pnlMin = searchParams.has('pnlMin')
        ? Number(searchParams.get('pnlMin'))
        : globalMinPnL;
      const pnlMax = searchParams.has('pnlMax')
        ? Number(searchParams.get('pnlMax'))
        : globalMaxPnL;
      const activePositionsMin = searchParams.has('activePositionsMin')
        ? Number(searchParams.get('activePositionsMin'))
        : globalMinActivePositions;
      const activePositionsMax = searchParams.has('activePositionsMax')
        ? Number(searchParams.get('activePositionsMax'))
        : globalMaxActivePositions;
      const winsMin = searchParams.has('winsMin')
        ? Number(searchParams.get('winsMin'))
        : globalMinWinAmount;
      const winsMax = searchParams.has('winsMax')
        ? Number(searchParams.get('winsMax'))
        : globalMaxWinAmount;
      const lossesMin = searchParams.has('lossesMin')
        ? Number(searchParams.get('lossesMin'))
        : globalMinLossAmount;
      const lossesMax = searchParams.has('lossesMax')
        ? Number(searchParams.get('lossesMax'))
        : globalMaxLossAmount;
      const winRateMin = searchParams.has('winRateMin')
        ? Number(searchParams.get('winRateMin'))
        : globalMinWinRate;
      const winRateMax = searchParams.has('winRateMax')
        ? Number(searchParams.get('winRateMax'))
        : globalMaxWinRate;
      const currentValueMin = searchParams.has('currentValueMin')
        ? Number(searchParams.get('currentValueMin'))
        : globalMinCurrentValue;
      const currentValueMax = searchParams.has('currentValueMax')
        ? Number(searchParams.get('currentValueMax'))
        : globalMaxCurrentValue;
      const totalPositionsMin = searchParams.has('totalPositionsMin')
        ? Number(searchParams.get('totalPositionsMin'))
        : globalMinTotalPositions;
      const totalPositionsMax = searchParams.has('totalPositionsMax')
        ? Number(searchParams.get('totalPositionsMax'))
        : globalMaxTotalPositions;

      // Get sorting parameters
      const sortBy = searchParams.get('sortBy');
      const sortDesc = searchParams.get('sortDesc');

      // Update all filter states
      setSearchQuery(search);
      setTempInputValue(search);
      setPnlRange([pnlMin, pnlMax]);
      setTempPnlRange([pnlMin, pnlMax]);
      setActivePositionsRange([activePositionsMin, activePositionsMax]);
      setTempActivePositionsRange([activePositionsMin, activePositionsMax]);
      setTotalWinsRange([winsMin, winsMax]);
      setTempTotalWinsRange([winsMin, winsMax]);
      setTotalLossesRange([lossesMin, lossesMax]);
      setTempTotalLossesRange([lossesMin, lossesMax]);
      setWinRateRange([winRateMin, winRateMax]);
      setTempWinRateRange([winRateMin, winRateMax]);
      setCurrentValueRange([currentValueMin, currentValueMax]);
      setTempCurrentValueRange([currentValueMin, currentValueMax]);
      setTotalPositionsRange([totalPositionsMin, totalPositionsMax]);
      setTempTotalPositionsRange([totalPositionsMin, totalPositionsMax]);

      // Update sorting if present
      if (sortBy) {
        setTraderPnlSorting([{ id: sortBy, desc: sortDesc === 'true' }]);
      }

      // Check if there are any active filters
      const hasActiveFilters =
        !!search ||
        pnlMin !== globalMinPnL ||
        pnlMax !== globalMaxPnL ||
        activePositionsMin !== globalMinActivePositions ||
        activePositionsMax !== globalMaxActivePositions ||
        winsMin !== globalMinWinAmount ||
        winsMax !== globalMaxWinAmount ||
        lossesMin !== globalMinLossAmount ||
        lossesMax !== globalMaxLossAmount ||
        winRateMin !== globalMinWinRate ||
        winRateMax !== globalMaxWinRate ||
        currentValueMin !== globalMinCurrentValue ||
        currentValueMax !== globalMaxCurrentValue ||
        totalPositionsMin !== globalMinTotalPositions ||
        totalPositionsMax !== globalMaxTotalPositions;

      // Set isFiltering to true if we have URL parameters
      setIsFiltering(hasActiveFilters);
    }
  }, [
    searchParams,
    isLoadingGlobalRange,
    globalMinPnL,
    globalMaxPnL,
    globalMinActivePositions,
    globalMaxActivePositions,
    globalMinWinAmount,
    globalMaxWinAmount,
    globalMinLossAmount,
    globalMaxLossAmount,
    globalMinWinRate,
    globalMaxWinRate,
    globalMinCurrentValue,
    globalMaxCurrentValue,
    globalMinTotalPositions,
    globalMaxTotalPositions
  ]);

  const handleFilter = () => {
    // Update the actual filter values with the temporary ones
    setSearchQuery(tempInputValue);
    setPnlRange(tempPnlRange);
    setActivePositionsRange(tempActivePositionsRange);
    setTotalWinsRange(tempTotalWinsRange);
    setTotalLossesRange(tempTotalLossesRange);
    setWinRateRange(tempWinRateRange);
    setCurrentValueRange(tempCurrentValueRange);
    setTotalPositionsRange(tempTotalPositionsRange);
    setIsFiltering(false);
    hasExplicitUrlParams.current = true;

    // Update URL with filter parameters, only including non-default values
    const params = new URLSearchParams();
    const currentParams = new URLSearchParams(searchParams.toString());

    // Preserve essential non-filter params
    if (currentParams.has('pageSize'))
      params.set('pageSize', currentParams.get('pageSize')!);
    if (currentParams.has('view'))
      params.set('view', currentParams.get('view')!);

    // Add search query if present
    if (tempInputValue) {
      params.set('search', tempInputValue);
    }

    // Only add parameters if they differ from the global defaults
    if (tempPnlRange[0] !== globalMinPnL) {
      params.set('pnlMin', tempPnlRange[0].toString());
    }
    if (tempPnlRange[1] !== globalMaxPnL) {
      params.set('pnlMax', tempPnlRange[1].toString());
    }

    if (tempActivePositionsRange[0] !== globalMinActivePositions) {
      params.set('activePositionsMin', tempActivePositionsRange[0].toString());
    }
    if (tempActivePositionsRange[1] !== globalMaxActivePositions) {
      params.set('activePositionsMax', tempActivePositionsRange[1].toString());
    }

    if (tempTotalWinsRange[0] !== globalMinWinAmount) {
      params.set('winsMin', tempTotalWinsRange[0].toString());
    }
    if (tempTotalWinsRange[1] !== globalMaxWinAmount) {
      params.set('winsMax', tempTotalWinsRange[1].toString());
    }

    if (tempTotalLossesRange[0] !== globalMinLossAmount) {
      params.set('lossesMin', tempTotalLossesRange[0].toString());
    }
    if (tempTotalLossesRange[1] !== globalMaxLossAmount) {
      params.set('lossesMax', tempTotalLossesRange[1].toString());
    }

    if (tempWinRateRange[0] !== globalMinWinRate) {
      params.set('winRateMin', tempWinRateRange[0].toString());
    }
    if (tempWinRateRange[1] !== globalMaxWinRate) {
      params.set('winRateMax', tempWinRateRange[1].toString());
    }

    if (tempCurrentValueRange[0] !== globalMinCurrentValue) {
      params.set('currentValueMin', tempCurrentValueRange[0].toString());
    }
    if (tempCurrentValueRange[1] !== globalMaxCurrentValue) {
      params.set('currentValueMax', tempCurrentValueRange[1].toString());
    }

    if (tempTotalPositionsRange[0] !== globalMinTotalPositions) {
      params.set('totalPositionsMin', tempTotalPositionsRange[0].toString());
    }
    if (tempTotalPositionsRange[1] !== globalMaxTotalPositions) {
      params.set('totalPositionsMax', tempTotalPositionsRange[1].toString());
    }

    // Add sorting parameters (these should always reflect the current state)
    if (traderPnlSorting.length > 0) {
      params.set('sortBy', traderPnlSorting[0].id);
      params.set('sortDesc', traderPnlSorting[0].desc.toString());
    }

    router.push(`/traders?${params.toString()}`);
  };

  const handleReset = () => {
    setTempInputValue('');
    setTempPnlRange([globalMinPnL, globalMaxPnL]);
    setTempActivePositionsRange([
      globalMinActivePositions,
      globalMaxActivePositions
    ]);
    setTempTotalWinsRange([globalMinWinAmount, globalMaxWinAmount]);
    setTempTotalLossesRange([globalMinLossAmount, globalMaxLossAmount]);
    setTempWinRateRange([globalMinWinRate, globalMaxWinRate]);
    setTempCurrentValueRange([globalMinCurrentValue, globalMaxCurrentValue]);
    setTempTotalPositionsRange([
      globalMinTotalPositions,
      globalMaxTotalPositions
    ]);

    setSearchQuery('');
    setPnlRange([globalMinPnL, globalMaxPnL]);
    setActivePositionsRange([
      globalMinActivePositions,
      globalMaxActivePositions
    ]);
    setTotalWinsRange([globalMinWinAmount, globalMaxWinAmount]);
    setTotalLossesRange([globalMinLossAmount, globalMaxLossAmount]);
    setWinRateRange([globalMinWinRate, globalMaxWinRate]);
    setCurrentValueRange([globalMinCurrentValue, globalMaxCurrentValue]);
    setTotalPositionsRange([globalMinTotalPositions, globalMaxTotalPositions]);

    // Clear URL parameters except for view
    const params = new URLSearchParams();
    const viewId = searchParams.get('view');
    if (viewId) params.set('view', viewId);
    router.push(`/traders?${params.toString()}`);
  };

  // Handle rate limit errors with better user feedback
  useEffect(() => {
    if (isError) {
      const errorMessage =
        error instanceof Error ? error.message : 'An unknown error occurred';

      // Check if this is a rate limiting error
      if (
        errorMessage.includes('Too many requests') ||
        errorMessage.includes('rate limit')
      ) {
        toast({
          title: 'Rate limit reached',
          description:
            "The system is experiencing high traffic. We're retrying your request automatically.",
          variant: 'default',
          duration: 5000
        });
      } else if (errorMessage) {
        toast({
          title: 'Error loading data',
          description: errorMessage,
          variant: 'destructive',
          duration: 5000
        });
      }
    }
  }, [isError, error]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatInteger = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0
    }).format(value);
  };

  const handleSaveView = async (name: string) => {
    if (!authenticated) {
      setShowDialog(true);
      return;
    }

    const currentFilters = {
      sorting: traderPnlSorting,
      searchQuery: [searchQuery],
      pnlRange,
      activePositionsRange,
      totalWinsRange,
      totalLossesRange,
      winRateRange,
      currentValueRange,
      totalPositionsRange
    };

    try {
      setToastState('loading');
      await saveTraderView({ name, filters: currentFilters });
      setToastState('success');
      setTimeout(() => setToastState('initial'), 2000);
    } catch (error) {
      console.error('Failed to save view:', error);
      setToastState('initial');
    }
  };

  // --- Tab State Logic (similar to Detail.tsx) ---
  const VALID_DASHBOARD_TABS = ['overall', 'categories'];

  // Initialize with a default tab instead of using hash immediately
  const [activeTab, setActiveTab] = useState<string>('overall');

  // Move hash reading to useEffect (client-side only)
  useEffect(() => {
    // Only run on the client
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.substring(1);
      if (VALID_DASHBOARD_TABS.includes(hash)) {
        setActiveTab(hash);
      }
    }
  }, [pathname]);

  const handleTabChange = (value: string) => {
    if (VALID_DASHBOARD_TABS.includes(value)) {
      setActiveTab(value);

      // When changing tabs, clear URL parameters except category if going to categories tab
      const params = new URLSearchParams();
      if (value === 'categories' && selectedCategory) {
        params.set('category', selectedCategory);
      }

      // Update URL with cleared parameters and new hash
      router.push(`${pathname}?${params.toString()}#${value}`, {
        scroll: false
      });

      // Reset all filter states to defaults when switching tabs
      setSearchQuery('');
      setTempInputValue('');
      setPnlRange([globalMinPnL, globalMaxPnL]);
      setTempPnlRange([globalMinPnL, globalMaxPnL]);
      setActivePositionsRange([
        globalMinActivePositions,
        globalMaxActivePositions
      ]);
      setTempActivePositionsRange([
        globalMinActivePositions,
        globalMaxActivePositions
      ]);
      setTotalWinsRange([globalMinWinAmount, globalMaxWinAmount]);
      setTempTotalWinsRange([globalMinWinAmount, globalMaxWinAmount]);
      setTotalLossesRange([globalMinLossAmount, globalMaxLossAmount]);
      setTempTotalLossesRange([globalMinLossAmount, globalMaxLossAmount]);
      setWinRateRange([globalMinWinRate, globalMaxWinRate]);
      setTempWinRateRange([globalMinWinRate, globalMaxWinRate]);
      setCurrentValueRange([globalMinCurrentValue, globalMaxCurrentValue]);
      setTempCurrentValueRange([globalMinCurrentValue, globalMaxCurrentValue]);
      setTotalPositionsRange([
        globalMinTotalPositions,
        globalMaxTotalPositions
      ]);
      setTempTotalPositionsRange([
        globalMinTotalPositions,
        globalMaxTotalPositions
      ]);

      // Reset sorting to default
      setTraderPnlSorting([{ id: 'overall_gain', desc: true }]);
      setCategoryPerformanceSorting([{ id: 'overall_gain', desc: true }]);
    }
  };

  // Move this state declaration up from the category tab section
  // Initialize with a sensible default instead of empty string
  const [selectedCategory, setSelectedCategory] = useState<string>('Politics');
  const [categoryPerformanceSorting, setCategoryPerformanceSorting] =
    useState<SortingState>([{ id: 'overall_gain', desc: true }]);

  // Replace the existing tag fetching logic
  const { data: overallStats } = overallStatsQuery(true);
  const { data: availableTagsData, isLoading: isLoadingTags } =
    availableTraderTagsQuery(activeTab === 'categories');
  const [availableCategories, setAvailableCategories] = useState<
    Array<{ tag: string; event_count: number }>
  >([]);

  // Update useEffect for selectedCategory to also check URL
  useEffect(() => {
    if (availableTagsData?.data && availableTagsData.data.length > 0) {
      // Pass the data objects directly
      setAvailableCategories(availableTagsData.data);

      // If we have a category in URL, prioritize that
      const categoryFromUrl = searchParams.get('category');
      const tags = availableTagsData.data.map(
        (item: { tag: string; event_count: number }) => item.tag
      );

      if (categoryFromUrl && tags.includes(categoryFromUrl)) {
        // Use the category from URL if it exists in our options
        setSelectedCategory(categoryFromUrl);
      } else if (!tags.includes(selectedCategory)) {
        // Otherwise fallback to default logic
        // Use Politics if available, otherwise use the first category
        const defaultCategory = tags.includes('Politics')
          ? 'Politics'
          : tags[0];
        setSelectedCategory(defaultCategory);
      }
    }
  }, [availableTagsData, selectedCategory, searchParams]);

  // Update category selection to modify URL
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);

    // Update URL with the selected category
    const params = new URLSearchParams(searchParams.toString());
    params.set('category', category);

    // Preserve the hash for the current tab
    router.push(`/traders?${params.toString()}#categories`, {
      scroll: false
    });
  };

  // Query for traders by category
  const {
    data: tradersByCategoryData = [],
    isLoading: isLoadingTradersByCategory
  } = tradersByTagQuery(
    selectedCategory,
    categoryPerformanceSorting.length > 0
      ? categoryPerformanceSorting[0]
      : undefined,
    activeTab === 'categories' && !!selectedCategory
  );

  // Add a useEffect to track category changes
  useEffect(() => {
    // This will trigger tradersByTagQuery to refetch when selectedCategory changes
    // Only trigger if we have a valid category selected
    if (selectedCategory) {
      // The query will automatically update since we're using the selectedCategory in the query key
      console.log(`Loading traders for category: ${selectedCategory}`);
    }
  }, [selectedCategory]);

  // Update Category Performance sorting handler as well
  const handleCategoryPerformanceSortingChange = (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState)
  ) => {
    // Handle both direct values and updater functions
    const newSorting =
      typeof updaterOrValue === 'function'
        ? updaterOrValue(categoryPerformanceSorting)
        : updaterOrValue;

    setCategoryPerformanceSorting(newSorting);
    hasExplicitUrlParams.current = true;

    if (newSorting.length > 0 && typeof window !== 'undefined') {
      const currentHash = window.location.hash;
      const params = new URLSearchParams(searchParams.toString());
      params.set('sortBy', newSorting[0].id);
      params.set('sortDesc', newSorting[0].desc.toString());
      router.push(`/traders?${params.toString()}${currentHash}`, {
        scroll: false
      });
    }
  };

  return (
    <section className="w-full py-4">
      <h2 className="text-2xl font-display mb-4 text-gray-800 border-b pb-2 border-gray-200 col-span-1 sm:col-span-2">
        Leaderboards
      </h2>
      {isError ? (
        <div className="flex flex-col justify-center items-center h-64">
          <p className="text-red-500 mb-4">
            Error loading data. Please try refreshing the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[#1652f0] text-white text-sm font-medium rounded-lg hover:bg-[#1652f0]/90 focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50"
          >
            Refresh
          </button>
        </div>
      ) : (
        <Tabs
          value={activeTab}
          className="w-full"
          onValueChange={handleTabChange}
        >
          <div className="flex justify-start mb-6">
            <TabsList className="relative bg-white border border-gray-200">
              <TabsTrigger value="overall">Overall</TabsTrigger>
              <TabsTrigger value="categories">Categories</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overall">
            <div className="mb-6 space-y-4">
              <Accordion
                type="single"
                collapsible
                defaultValue={
                  searchQuery ||
                  pnlRange[0] !== globalMinPnL ||
                  pnlRange[1] !== globalMaxPnL ||
                  activePositionsRange[0] !== globalMinActivePositions ||
                  activePositionsRange[1] !== globalMaxActivePositions ||
                  totalWinsRange[0] !== globalMinWinAmount ||
                  totalWinsRange[1] !== globalMaxWinAmount ||
                  totalLossesRange[0] !== globalMinLossAmount ||
                  totalLossesRange[1] !== globalMaxLossAmount ||
                  winRateRange[0] !== globalMinWinRate ||
                  winRateRange[1] !== globalMaxWinRate ||
                  currentValueRange[0] !== globalMinCurrentValue ||
                  currentValueRange[1] !== globalMaxCurrentValue ||
                  totalPositionsRange[0] !== globalMinTotalPositions ||
                  totalPositionsRange[1] !== globalMaxTotalPositions
                    ? 'filters'
                    : undefined
                }
              >
                <AccordionItem value="filters">
                  <AccordionTrigger className="hover:no-underline my-0 py-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      <span>Filters</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="bg-white rounded-lg border border-gray-200 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
                        <RangeFilter
                          min={globalMinPnL}
                          max={globalMaxPnL}
                          currentRange={pnlRange}
                          onRangeChange={setTempPnlRange}
                          className="w-full"
                          title="Overall PnL"
                          formatValue={formatCurrency}
                        />
                        <RangeFilter
                          min={globalMinCurrentValue}
                          max={globalMaxCurrentValue}
                          currentRange={currentValueRange}
                          onRangeChange={setTempCurrentValueRange}
                          className="w-full"
                          title="Current Value"
                          formatValue={formatCurrency}
                        />
                        <RangeFilter
                          min={globalMinActivePositions}
                          max={globalMaxActivePositions}
                          currentRange={activePositionsRange}
                          onRangeChange={setTempActivePositionsRange}
                          className="w-full"
                          title="Active Positions"
                          formatValue={formatInteger}
                        />
                        <RangeFilter
                          min={globalMinWinAmount}
                          max={globalMaxWinAmount}
                          currentRange={totalWinsRange}
                          onRangeChange={setTempTotalWinsRange}
                          className="w-full"
                          title="Total Wins"
                          formatValue={formatCurrency}
                        />
                        <RangeFilter
                          min={globalMinLossAmount}
                          max={globalMaxLossAmount}
                          currentRange={totalLossesRange}
                          onRangeChange={setTempTotalLossesRange}
                          className="w-full"
                          title="Total Losses"
                          formatValue={formatCurrency}
                        />
                        <RangeFilter
                          min={globalMinTotalPositions}
                          max={globalMaxTotalPositions}
                          currentRange={totalPositionsRange}
                          onRangeChange={setTempTotalPositionsRange}
                          className="w-full"
                          title="Total Positions"
                          formatValue={formatInteger}
                        />
                        <RangeFilter
                          min={globalMinWinRate}
                          max={globalMaxWinRate}
                          currentRange={winRateRange}
                          onRangeChange={setTempWinRateRange}
                          className="w-full"
                          title="Win Rate (%)"
                          formatValue={(value) => `${Math.round(value)}%`}
                        />
                      </div>
                      <div className="flex flex-col md:flex-row gap-2 items-center p-4">
                        <input
                          type="search"
                          placeholder="Search by trader name or ID..."
                          value={tempInputValue}
                          onChange={(e) => setTempInputValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleFilter();
                            }
                          }}
                          className="w-full md:w-1/3 px-3 py-2 bg-white border border-gray-200 rounded-lg focus:border-[#1652f0]/50 focus:outline-none text-gray-900 text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:w-4 [&::-webkit-search-cancel-button]:h-4 [&::-webkit-search-cancel-button]:bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20fill%3D%22rgb(22%2C%2082%2C%20240)%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M19%206.41L17.59%205%2012%2010.59%206.41%205%205%206.41%2010.59%2012%205%2017.59%206.41%2019%2012%2013.41%2017.59%2019%2019%2017.59%2013.41%2012z%22%2F%3E%3C%2Fsvg%3E')] [&::-webkit-search-cancel-button]:bg-contain [&::-webkit-search-cancel-button]:cursor-pointer"
                        />
                        <div className="flex gap-2 w-full md:w-auto">
                          <button
                            onClick={handleFilter}
                            className="flex-1 md:flex-none px-4 py-2 bg-[#1652f0] text-white text-sm font-medium rounded-lg hover:bg-[#1652f0]/90 focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50 flex items-center justify-center gap-2"
                          >
                            <Filter className="h-4 w-4" />
                            Apply Filters
                          </button>
                          <button
                            onClick={handleReset}
                            className="flex-1 md:flex-none px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500/50 flex items-center justify-center gap-2"
                          >
                            <FilterX className="h-4 w-4" />
                            Clear Filters
                          </button>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {authenticated && (
                <div className="flex flex-col md:flex-row gap-2 items-center">
                  <div className="flex gap-2 w-full md:w-1/3">
                    <Select
                      value={searchParams.get('view') || 'all'}
                      onValueChange={(value) => {
                        if (value === 'all') {
                          router.push('/traders');
                        } else {
                          const view = savedViews?.find(
                            (v: SavedTraderView) => v.id.toString() === value
                          );
                          if (view) {
                            const params = new URLSearchParams();

                            // Add view ID for reference (optional)
                            params.set('view', value);

                            // Add all filter parameters
                            if (view.filters.searchQuery[0]) {
                              params.set('search', view.filters.searchQuery[0]);
                            }

                            // PnL range
                            params.set(
                              'pnlMin',
                              view.filters.pnlRange[0].toString()
                            );
                            params.set(
                              'pnlMax',
                              view.filters.pnlRange[1].toString()
                            );

                            // Active positions range
                            params.set(
                              'activePositionsMin',
                              view.filters.activePositionsRange[0].toString()
                            );
                            params.set(
                              'activePositionsMax',
                              view.filters.activePositionsRange[1].toString()
                            );

                            // Wins range
                            params.set(
                              'winsMin',
                              view.filters.totalWinsRange[0].toString()
                            );
                            params.set(
                              'winsMax',
                              view.filters.totalWinsRange[1].toString()
                            );

                            // Losses range
                            params.set(
                              'lossesMin',
                              view.filters.totalLossesRange[0].toString()
                            );
                            params.set(
                              'lossesMax',
                              view.filters.totalLossesRange[1].toString()
                            );

                            // Win rate range
                            params.set(
                              'winRateMin',
                              view.filters.winRateRange[0].toString()
                            );
                            params.set(
                              'winRateMax',
                              view.filters.winRateRange[1].toString()
                            );

                            // Current value range
                            params.set(
                              'currentValueMin',
                              view.filters.currentValueRange[0].toString()
                            );
                            params.set(
                              'currentValueMax',
                              view.filters.currentValueRange[1].toString()
                            );

                            // Total positions range
                            params.set(
                              'totalPositionsMin',
                              view.filters.totalPositionsRange[0].toString()
                            );
                            params.set(
                              'totalPositionsMax',
                              view.filters.totalPositionsRange[1].toString()
                            );

                            // Sorting
                            if (view.filters.sorting.length > 0) {
                              params.set('sortBy', view.filters.sorting[0].id);
                              params.set(
                                'sortDesc',
                                view.filters.sorting[0].desc.toString()
                              );
                            }

                            router.push(`/traders?${params.toString()}`);
                          }
                        }
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a view" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Traders</SelectItem>
                        {savedViews?.map((view: SavedTraderView) => (
                          <SelectItem key={view.id} value={view.id.toString()}>
                            {view.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {searchParams.get('view') &&
                      searchParams.get('view') !== 'all' && (
                        <Button
                          variant="outline"
                          size="icon"
                          className="hover:text-red-500 hover:border-red-500 text-gray-500"
                          onClick={() => {
                            const viewId = searchParams.get('view');
                            if (viewId) {
                              deleteTraderView(Number(viewId));
                              const params = new URLSearchParams();
                              params.delete('view');
                              router.push(`/traders?${params.toString()}`);
                            }
                          }}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      )}
                  </div>
                  <div
                    className={toastState === 'initial' ? 'cursor-pointer' : ''}
                    onClick={
                      toastState === 'initial'
                        ? () => setToastState('naming')
                        : undefined
                    }
                  >
                    <MarketViewToast
                      state={toastState}
                      onSave={handleSaveView}
                      onCancel={() => setToastState('initial')}
                    />
                  </div>
                </div>
              )}
            </div>

            <DataTable
              columns={DashboardColumns}
              data={traderPnlData || []}
              sorting={traderPnlSorting}
              onSortingChange={handleSortingChange}
              isLoading={isLoadingTraderPnl}
              pageSize={pageSize}
              onPageSizeChange={handlePageSizeChange}
            />
            <div className="text-xs italic text-gray-500 mt-4">
              Showing top {formatInteger(traderPnlData?.length || 0)} results{' '}
              {(searchQuery ||
                pnlRange[0] !== globalMinPnL ||
                pnlRange[1] !== globalMaxPnL ||
                activePositionsRange[0] !== globalMinActivePositions ||
                activePositionsRange[1] !== globalMaxActivePositions ||
                totalWinsRange[0] !== globalMinWinAmount ||
                totalWinsRange[1] !== globalMaxWinAmount ||
                totalLossesRange[0] !== globalMinLossAmount ||
                totalLossesRange[1] !== globalMaxLossAmount ||
                winRateRange[0] !== globalMinWinRate ||
                winRateRange[1] !== globalMaxWinRate ||
                currentValueRange[0] !== globalMinCurrentValue ||
                currentValueRange[1] !== globalMaxCurrentValue ||
                totalPositionsRange[0] !== globalMinTotalPositions ||
                totalPositionsRange[1] !== globalMaxTotalPositions) &&
                'matching your filters'}
            </div>
          </TabsContent>

          <TabsContent value="categories">
            <div>
              {/* <h2 className="text-2xl font-display mt-2 mb-4 text-gray-800 border-b pb-2 border-gray-200 col-span-2">
                Trader Performance by Category
              </h2> */}
              <div className="mb-6 flex flex-col md:flex-row items-start md:items-center gap-4">
                <div className="w-full md:w-1/3">
                  {isLoadingTags ? (
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-4 w-4 animate-spin text-[#1652f0]" />
                      <span className="text-sm text-gray-500">
                        Loading categories...
                      </span>
                    </div>
                  ) : availableCategories.length === 0 ? (
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                      <span className="text-sm text-gray-500">
                        No categories available
                      </span>
                    </div>
                  ) : (
                    <CategorySelector
                      categories={availableCategories}
                      selectedCategory={selectedCategory}
                      onCategoryChange={handleCategoryChange}
                    />
                  )}
                </div>
                {selectedCategory &&
                  !isLoadingTags &&
                  availableCategories.length > 0 && (
                    <Link
                      href={`/tags/${selectedCategory}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-[#1652f0] hover:underline font-medium text-xs"
                    >
                      <span>View Details</span>
                      <ExternalLink className="ml-1 h-4 w-4" />
                    </Link>
                  )}
              </div>
              <div>
                <DataTable
                  columns={CategoryLeaderboardColumns}
                  data={tradersByCategoryData?.data || []}
                  sorting={categoryPerformanceSorting}
                  onSortingChange={handleCategoryPerformanceSortingChange}
                  pageSize={pageSize}
                  onPageSizeChange={handlePageSizeChange}
                  isLoading={isLoadingTradersByCategory}
                />
              </div>
              <div className="text-xs italic text-gray-500 mt-4">
                Showing top{' '}
                {formatInteger(tradersByCategoryData?.data?.length || 0)}{' '}
                results{' '}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </section>
  );
}

export default Dashboard;
