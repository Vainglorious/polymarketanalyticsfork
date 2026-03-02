'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Loader2, Filter, FilterX } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from './DashboardColumns';
import { usePolymarketData } from '@/context/DataContext';
import RangeFilter from '../Filters/RangeFilter';
import { toast } from '@/components/ui/Toasts/use-toast';
import TagFilter from '../Filters/TagFilter';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '@/components/ui/accordion';
import { cn } from '@/utils';
import CategorySelector from '../Filters/CategorySelector';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export function Dashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const {
    traderPnlQuery,
    updateFavorite,
    isUpdatingFavorite,
    marketTagsQuery,
    traderTagsQuery,
    tradersByTagQuery,
    walletReady
  } = usePolymarketData();

  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [selectedTraderTags, setSelectedTraderTags] = useState<string[]>([]);
  const [traderPnlSorting, setTraderPnlSorting] = useState<SortingState>([
    { id: 'rank', desc: false }
  ]);
  const [pageSize, setPageSize] = useState<number>(
    Number(searchParams.get('pageSize')) || 100
  );

  const [selectedOverallCategory, setSelectedOverallCategory] =
    useState<string>('Overall');
  const [tempSelectedOverallCategory, setTempSelectedOverallCategory] =
    useState<string>('Overall');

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

  const [serverPage, setServerPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const SERVER_PAGE_SIZE = pageSize;

  const {
    data: traderPnlResult,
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
    totalPositionsRange,
    selectedOverallCategory,
    selectedTraderTags,
    undefined,        // includeFavoritesOnly
    serverPage,
    pageSize
  );

  useEffect(() => {
    if (traderPnlResult) {
      const result = traderPnlResult as any;
      setTotalResults(result.total || 0);
      setTotalPages(result.totalPages || 1);
    }
  }, [traderPnlResult]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setServerPage(1);
  }, [searchQuery, selectedOverallCategory, selectedTraderTags, pnlRange, activePositionsRange, totalWinsRange, totalLossesRange, winRateRange, currentValueRange, totalPositionsRange, traderPnlSorting, pageSize]);

  const traderPnlData = (traderPnlResult as any)?.data || [];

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
    const fetchGlobalRange = async (category: string) => {
      setIsLoadingGlobalRange(true);
      try {
        const endpoint = '/api/traders-tag-performance';
        const body = { getGlobalRange: true, tag: category };

        const params = new URLSearchParams({
          getGlobalRange: 'true',
          tag: category
        });
        const response = await fetch(`/api/traders-tag-performance?${params.toString()}`);

        if (!response.ok) throw new Error('Failed to fetch global range');
        const data = await response.json();
        setGlobalMinPnL(data.minPnL ?? 0);
        setGlobalMaxPnL(data.maxPnL ?? 0);
        setGlobalMinActivePositions(data.minActivePositions ?? 0);
        setGlobalMaxActivePositions(data.maxActivePositions ?? 0);
        setGlobalMinWinAmount(data.minWinAmount ?? 0);
        setGlobalMaxWinAmount(data.maxWinAmount ?? 0);
        setGlobalMinLossAmount(data.minLossAmount ?? 0);
        setGlobalMaxLossAmount(data.maxLossAmount ?? 0);
        setGlobalMinWinRate(data.minWinRate ?? 0);
        setGlobalMaxWinRate(data.maxWinRate ?? 100);
        setGlobalMinCurrentValue(data.minCurrentValue ?? 0);
        setGlobalMaxCurrentValue(data.maxCurrentValue ?? 0);
        setGlobalMinTotalPositions(data.minTotalPositions ?? 0);
        setGlobalMaxTotalPositions(data.maxTotalPositions ?? 0);
      } catch (error) {
        console.error('Error fetching global range:', error);
        setGlobalMinPnL(0);
        setGlobalMaxPnL(0);
        setGlobalMinActivePositions(0);
        setGlobalMaxActivePositions(0);
        setGlobalMinWinAmount(0);
        setGlobalMaxWinAmount(0);
        setGlobalMinLossAmount(0);
        setGlobalMaxLossAmount(0);
        setGlobalMinWinRate(0);
        setGlobalMaxWinRate(100);
        setGlobalMinCurrentValue(0);
        setGlobalMaxCurrentValue(0);
        setGlobalMinTotalPositions(0);
        setGlobalMaxTotalPositions(0);
      } finally {
        setIsLoadingGlobalRange(false);
      }
    };

    fetchGlobalRange(selectedOverallCategory);
  }, [selectedOverallCategory]);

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
  const [tempSelectedTraderTags, setTempSelectedTraderTags] = useState<
    string[]
  >([]);

  const [showTraderTags, setShowTraderTags] = useState<boolean>(false);
  const [showActive, setShowActive] = useState<boolean>(false);

  const prevSelectedOverallCategory = useRef(selectedOverallCategory);

  const columns = useMemo(
    () => DashboardColumns({ showTraderTags }),
    [showTraderTags]
  );

  useEffect(() => {
    setTempInputValue('');
    setTempSelectedTraderTags([]);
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
    setTempSelectedOverallCategory(selectedOverallCategory);
  }, [
    selectedOverallCategory,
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

  useEffect(() => {
    if (!isLoadingGlobalRange) {
      const currentSearchFromUrl = searchParams.get('search') || '';
      const currentOverallCategoryFromUrl =
        searchParams.get('overallCategory') || 'Overall';
      const currentTraderTagFromUrl = searchParams.get('traderTag') || '';

      if (selectedOverallCategory !== currentOverallCategoryFromUrl) {
        setSelectedOverallCategory(currentOverallCategoryFromUrl);
        return;
      }

      const pnlMinFromUrl = searchParams.has('pnlMin')
        ? Number(searchParams.get('pnlMin'))
        : globalMinPnL;
      const pnlMaxFromUrl = searchParams.has('pnlMax')
        ? Number(searchParams.get('pnlMax'))
        : globalMaxPnL;
      const activePositionsMinFromUrl = searchParams.has('activePositionsMin')
        ? Number(searchParams.get('activePositionsMin'))
        : globalMinActivePositions;
      const activePositionsMaxFromUrl = searchParams.has('activePositionsMax')
        ? Number(searchParams.get('activePositionsMax'))
        : globalMaxActivePositions;
      const winsMinFromUrl = searchParams.has('winsMin')
        ? Number(searchParams.get('winsMin'))
        : globalMinWinAmount;
      const winsMaxFromUrl = searchParams.has('winsMax')
        ? Number(searchParams.get('winsMax'))
        : globalMaxWinAmount;
      const lossesMinFromUrl = searchParams.has('lossesMin')
        ? Number(searchParams.get('lossesMin'))
        : globalMinLossAmount;
      const lossesMaxFromUrl = searchParams.has('lossesMax')
        ? Number(searchParams.get('lossesMax'))
        : globalMaxLossAmount;
      const winRateMinFromUrl = searchParams.has('winRateMin')
        ? Number(searchParams.get('winRateMin'))
        : globalMinWinRate;
      const winRateMaxFromUrl = searchParams.has('winRateMax')
        ? Number(searchParams.get('winRateMax'))
        : globalMaxWinRate;
      const currentValueMinFromUrl = searchParams.has('currentValueMin')
        ? Number(searchParams.get('currentValueMin'))
        : globalMinCurrentValue;
      const currentValueMaxFromUrl = searchParams.has('currentValueMax')
        ? Number(searchParams.get('currentValueMax'))
        : globalMaxCurrentValue;
      const totalPositionsMinFromUrl = searchParams.has('totalPositionsMin')
        ? Number(searchParams.get('totalPositionsMin'))
        : globalMinTotalPositions;
      const totalPositionsMaxFromUrl = searchParams.has('totalPositionsMax')
        ? Number(searchParams.get('totalPositionsMax'))
        : globalMaxTotalPositions;

      const sortBy = searchParams.get('sortBy');
      const sortDesc = searchParams.get('sortDesc');

      if (
        prevSelectedOverallCategory.current === currentOverallCategoryFromUrl
      ) {
        setSearchQuery(currentSearchFromUrl);
        setInputValue(currentSearchFromUrl);
        setSelectedTraderTags(
          currentTraderTagFromUrl ? [currentTraderTagFromUrl] : []
        );
        setPnlRange([pnlMinFromUrl, pnlMaxFromUrl]);
        setActivePositionsRange([
          activePositionsMinFromUrl,
          activePositionsMaxFromUrl
        ]);
        setTotalWinsRange([winsMinFromUrl, winsMaxFromUrl]);
        setTotalLossesRange([lossesMinFromUrl, lossesMaxFromUrl]);
        setWinRateRange([winRateMinFromUrl, winRateMaxFromUrl]);
        setCurrentValueRange([currentValueMinFromUrl, currentValueMaxFromUrl]);
        setTotalPositionsRange([
          totalPositionsMinFromUrl,
          totalPositionsMaxFromUrl
        ]);

        setTempInputValue(currentSearchFromUrl);
        setTempSelectedTraderTags(
          currentTraderTagFromUrl ? [currentTraderTagFromUrl] : []
        );
        setTempPnlRange([pnlMinFromUrl, pnlMaxFromUrl]);
        setTempActivePositionsRange([
          activePositionsMinFromUrl,
          activePositionsMaxFromUrl
        ]);
        setTempTotalWinsRange([winsMinFromUrl, winsMaxFromUrl]);
        setTempTotalLossesRange([lossesMinFromUrl, lossesMaxFromUrl]);
        setTempWinRateRange([winRateMinFromUrl, winRateMaxFromUrl]);
        setTempCurrentValueRange([
          currentValueMinFromUrl,
          currentValueMaxFromUrl
        ]);
        setTempTotalPositionsRange([
          totalPositionsMinFromUrl,
          totalPositionsMaxFromUrl
        ]);
      }
      prevSelectedOverallCategory.current = currentOverallCategoryFromUrl;

      if (sortBy) {
        setTraderPnlSorting([{ id: sortBy, desc: sortDesc === 'true' }]);
      }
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
    globalMaxTotalPositions,
    selectedOverallCategory
  ]);

  const handleSortingChange = (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState)
  ) => {
    const newSorting =
      typeof updaterOrValue === 'function'
        ? updaterOrValue(traderPnlSorting)
        : updaterOrValue;

    setTraderPnlSorting(newSorting);

    if (newSorting.length > 0 && typeof window !== 'undefined') {
      const params = new URLSearchParams(searchParams.toString());
      params.set('sortBy', newSorting[0].id);
      params.set('sortDesc', newSorting[0].desc.toString());
      router.push(`${pathname}?${params.toString()}`, {
        scroll: false
      });
    }
  };

  const handlePageSizeChange = (
    newSize: number | ((oldSize: number) => number)
  ) => {
    const newPageSize =
      typeof newSize === 'function' ? newSize(pageSize) : newSize;

    setPageSize(newPageSize);
    setServerPage(1); // Reset to page 1 when page size changes

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(searchParams.toString());
      params.set('pageSize', newPageSize.toString());
      router.push(`${pathname}?${params.toString()}`, {
        scroll: false
      });
    }
  };

  const handleFilter = () => {
    setSearchQuery(tempInputValue);
    setSelectedTraderTags(tempSelectedTraderTags);
    setPnlRange(tempPnlRange);
    setActivePositionsRange(tempActivePositionsRange);
    setTotalWinsRange(tempTotalWinsRange);
    setTotalLossesRange(tempTotalLossesRange);
    setWinRateRange(tempWinRateRange);
    setCurrentValueRange(tempCurrentValueRange);
    setTotalPositionsRange(tempTotalPositionsRange);

    const params = new URLSearchParams();
    const currentParams = new URLSearchParams(searchParams.toString());

    if (currentParams.has('pageSize'))
      params.set('pageSize', currentParams.get('pageSize')!);

    if (selectedOverallCategory !== 'Overall') {
      params.set('overallCategory', selectedOverallCategory);
    }

    if (tempInputValue) {
      params.set('search', tempInputValue);
    }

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

    if (tempSelectedTraderTags.length > 0) {
      params.set('traderTag', tempSelectedTraderTags[0]);
    }

    if (traderPnlSorting.length > 0) {
      params.set('sortBy', traderPnlSorting[0].id);
      params.set('sortDesc', traderPnlSorting[0].desc.toString());
    }

    router.push(`${pathname}?${params.toString()}`);
  };

  const handleReset = () => {
    setSearchQuery('');
    setSelectedTraderTags([]);
    setSelectedOverallCategory('Overall');

    const params = new URLSearchParams();
    const currentParams = new URLSearchParams(searchParams.toString());
    if (currentParams.has('pageSize')) {
      params.set('pageSize', currentParams.get('pageSize')!);
    }
    if (traderPnlSorting.length > 0) {
      params.set('sortBy', traderPnlSorting[0].id);
      params.set('sortDesc', traderPnlSorting[0].desc.toString());
    }

    router.push(`${pathname}?${params.toString()}`);
  };

  useEffect(() => {
    if (isError) {
      const errorMessage =
        error instanceof Error ? error.message : 'An unknown error occurred';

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

  const { data: availableTraderTagsResponse, isLoading: tagsLoading } =
    marketTagsQuery(true);

  const { data: uniqueTagsResponse } = traderTagsQuery(true);

  const [overallTabCategories, setOverallTabCategories] = useState<
    Array<{ tag: string; event_count: number }>
  >([{ tag: 'Overall', event_count: -1 }]);

  const [allTraderTags, setAllTraderTags] = useState<string[]>([]);

  useEffect(() => {
    if (
      availableTraderTagsResponse?.data &&
      availableTraderTagsResponse.data.length > 0
    ) {
      const tags = availableTraderTagsResponse.data.map(
        (item: { tag: string; event_count: number }) => ({
          tag: item.tag,
          event_count: item.event_count
        })
      );
      setOverallTabCategories([{ tag: 'Overall', event_count: -1 }, ...tags]);
    } else if (availableTraderTagsResponse?.data?.length === 0) {
      setOverallTabCategories([{ tag: 'Overall', event_count: -1 }]);
    }
  }, [availableTraderTagsResponse]);

  useEffect(() => {
    if (uniqueTagsResponse?.data && uniqueTagsResponse.data.length > 0) {
      const traderTags = uniqueTagsResponse.data.map(
        (item: { tag: string }) => item.tag
      );
      setAllTraderTags(traderTags);
    } else {
      setAllTraderTags([]);
    }
  }, [uniqueTagsResponse]);

  const handleOverallCategoryChange = (newCategory: string) => {
    setSelectedOverallCategory(newCategory);
    setSearchQuery('');

    const params = new URLSearchParams();
    const currentUrlParams = new URLSearchParams(searchParams.toString());

    if (currentUrlParams.has('pageSize')) {
      params.set('pageSize', currentUrlParams.get('pageSize')!);
    }
    if (newCategory !== 'Overall') {
      params.set('overallCategory', newCategory);
    }
    if (traderPnlSorting.length > 0) {
      params.set('sortBy', traderPnlSorting[0].id);
      params.set('sortDesc', traderPnlSorting[0].desc.toString());
    }

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const areFiltersActive = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString());
    let active = false;
    params.forEach((value, key) => {
      if (
        key !== 'pageSize' &&
        key !== 'sortBy' &&
        key !== 'sortDesc' &&
        key !== 'overallCategory'
      ) {
        if (key === 'search' && value) active = true;
        if (key === 'traderTag' && value) active = true;
        if (
          key.startsWith('pnl') ||
          key.startsWith('activePositions') ||
          key.startsWith('wins') ||
          key.startsWith('losses') ||
          key.startsWith('winRate') ||
          key.startsWith('currentValue') ||
          key.startsWith('totalPositions')
        ) {
          active = true;
        }
      }
    });
    if (
      params.get('overallCategory') &&
      params.get('overallCategory') !== 'Overall'
    ) {
      active = true;
    }
    return active;
  }, [searchParams]);

  // Combined loading state
  const combinedIsLoading =
    !walletReady || isLoadingGlobalRange || isLoadingTraderPnl;

  {/* Helper to read active positions */}
  const getActive = (r: any) =>
    (typeof r.active_positions === 'number' ? r.active_positions : r.activePositions) ?? 0;

// Helper to read current value
const getCurrentValue = (r: any) =>
  (typeof r.total_current_value === 'number' ? r.total_current_value : r.currentValue) ?? 0;


  const displayedData = useMemo(() => {
    if (!traderPnlData) return [];
    if (!showActive) return traderPnlData;

  return traderPnlData.filter(
    (r: any) => getActive(r) >= 5 && getCurrentValue(r) >= 1000
  );
}, [showActive, traderPnlData]);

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
            className="px-4 py-2 bg-[#191919] text-white text-sm font-medium rounded-lg hover:bg-[#191919]/90 focus:outline-none focus:ring-2 focus:ring-[#191919]/50"
          >
            Refresh
          </button>
        </div>
      ) : (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-start gap-4 mb-6">
            <div className="w-full sm:w-1/3">
              <label
                htmlFor="overallCategorySelect"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Category
              </label>
              {tagsLoading ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#191919]" />
                  <span className="text-sm text-gray-500">
                    Loading categories...
                  </span>
                </div>
              ) : (
                <CategorySelector
                  categories={overallTabCategories}
                  selectedCategory={selectedOverallCategory}
                  onCategoryChange={handleOverallCategoryChange}
                />
              )}
            </div>

            <div className="relative w-full sm:w-auto">
              <Accordion
                type="single"
                collapsible
                defaultValue={areFiltersActive ? 'filters' : undefined}
                className="w-full sm:w-auto"
              >
                <AccordionItem value="filters" className="border-none">
                  <AccordionTrigger
                    className={cn(
                      'hover:no-underline text-sm w-full flex justify-between items-center p-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50',
                      'sm:px-4 sm:py-2 sm:font-medium sm:justify-center sm:gap-2 sm:bg-white sm:text-[#191919] sm:border sm:border-gray-200 sm:hover:bg-gray-50 sm:focus:outline-none sm:focus:ring-2 sm:focus:ring-[#191919]/50 sm:w-auto'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      <span>Filters</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent
                    className={cn(
                      'overflow-hidden w-full',
                      'sm:absolute sm:mt-1 sm:left-0 sm:z-50 sm:w-[500px] md:w-[700px] lg:w-[800px]'
                    )}
                  >
                    <div className="bg-white rounded-lg border border-gray-200 space-y-4 p-4 sm:shadow-xl">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="w-full">
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Trader Tags
                          </label>
                          {false ? (
                            <div className="flex items-center space-x-2 p-2 border border-gray-200 rounded-lg">
                              <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                              <span className="text-xs text-gray-500">
                                Loading trader tags...
                              </span>
                            </div>
                          ) : (
                            <TagFilter
                              tags={allTraderTags}
                              selectedTags={tempSelectedTraderTags}
                              onSelect={setTempSelectedTraderTags}
                              className="w-full"
                              singleSelect={true}
                            />
                          )}
                        </div>
                        <RangeFilter
                          min={globalMinPnL}
                          max={globalMaxPnL}
                          currentRange={tempPnlRange}
                          onRangeChange={setTempPnlRange}
                          className="w-full"
                          title="Overall PnL"
                          formatValue={formatCurrency}
                        />
                        <RangeFilter
                          min={globalMinCurrentValue}
                          max={globalMaxCurrentValue}
                          currentRange={tempCurrentValueRange}
                          onRangeChange={setTempCurrentValueRange}
                          className="w-full"
                          title="Current Value"
                          formatValue={formatCurrency}
                        />
                        <RangeFilter
                          min={globalMinActivePositions}
                          max={globalMaxActivePositions}
                          currentRange={tempActivePositionsRange}
                          onRangeChange={setTempActivePositionsRange}
                          className="w-full"
                          title="Active Positions"
                          formatValue={formatInteger}
                        />
                        <RangeFilter
                          min={globalMinWinAmount}
                          max={globalMaxWinAmount}
                          currentRange={tempTotalWinsRange}
                          onRangeChange={setTempTotalWinsRange}
                          className="w-full"
                          title="Total Wins"
                          formatValue={formatCurrency}
                        />
                        <RangeFilter
                          min={globalMinLossAmount}
                          max={globalMaxLossAmount}
                          currentRange={tempTotalLossesRange}
                          onRangeChange={setTempTotalLossesRange}
                          className="w-full"
                          title="Total Losses"
                          formatValue={formatCurrency}
                        />
                        <RangeFilter
                          min={globalMinTotalPositions}
                          max={globalMaxTotalPositions}
                          currentRange={tempTotalPositionsRange}
                          onRangeChange={setTempTotalPositionsRange}
                          className="w-full"
                          title="Total Positions"
                          formatValue={formatInteger}
                        />
                        <RangeFilter
                          min={globalMinWinRate}
                          max={globalMaxWinRate}
                          currentRange={tempWinRateRange}
                          onRangeChange={setTempWinRateRange}
                          className="w-full"
                          title="Win Rate (%)"
                          formatValue={(value) => `${Math.round(value)}%`}
                        />
                      </div>
                      <div className="flex flex-col md:flex-row gap-2 items-center">
                        <input
                          type="search"
                          placeholder={`Search by trader name or ID${selectedOverallCategory !== 'Overall' ? ` in ${selectedOverallCategory}` : ''}...`}
                          value={tempInputValue}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setTempInputValue(e.target.value)
                          }
                          onKeyDown={(
                            e: React.KeyboardEvent<HTMLInputElement>
                          ) => {
                            if (e.key === 'Enter') {
                              handleFilter();
                            }
                          }}
                          className="w-full md:w-1/3 px-3 py-2 bg-white border border-gray-200 rounded-lg focus:border-[#191919]/50 focus:outline-none text-gray-900 text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:w-4 [&::-webkit-search-cancel-button]:h-4 [&::-webkit-search-cancel-button]:bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20fill%3D%22rgb(22%2C%2082%2C%20240)%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M19%206.41L17.59%205%2012%2010.59%206.41%205%205%206.41%2010.59%2012%205%2017.59%206.41%2019%2012%2013.41%2017.59%2019%2019%2017.59%2013.41%2012z%22%2F%3E%3C%2Fsvg%3E')] [&::-webkit-search-cancel-button]:bg-contain [&::-webkit-search-cancel-button]:cursor-pointer"
                        />
                        <div className="flex gap-2 w-full md:w-auto">
                          <button
                            onClick={handleFilter}
                            className="flex-1 md:flex-none px-4 py-2 bg-[#191919] text-white text-sm font-medium rounded-lg hover:bg-[#191919]/90 focus:outline-none focus:ring-2 focus:ring-[#191919]/50 flex items-center justify-center gap-2"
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
            </div>

            {/* Trader Tags Toggle Switch and Active Toggle Switch */}
            <div className="flex items-center space-x-2 pb-1 sm:pb-0 sm:ml-1 mb-1.5">
              <Switch
                id="trader-tags-toggle"
                checked={showTraderTags}
                onCheckedChange={setShowTraderTags}
                aria-label="Toggle trader tags"
                className="data-[state=checked]:bg-[#191919]"
              />
              <Label
                htmlFor="trader-tags-toggle"
                className="text-sm text-gray-700"
              >
                Show Trader Tags
              </Label>
              <Switch
                id="active-toggle"
                checked={showActive}
                onCheckedChange={setShowActive}
                aria-label="Toggle active"
                className="data-[state=checked]:bg-[#191919]"
              />
              <Label
                htmlFor="trader-tags-active-positions-toggle"
                className="text-sm text-gray-700"
              >
                Active
              </Label>
            </div>
          </div>

          <DataTable
            columns={columns}
            data={displayedData}
            sorting={traderPnlSorting}
            onSortingChange={handleSortingChange}
            isLoading={combinedIsLoading}
            manualPagination={true}
            pageCount={Math.ceil(totalResults / pageSize) || 1}
            pagination={{ pageIndex: serverPage - 1, pageSize: pageSize }}
            onPaginationChange={(updater) => {
              const newPagination = typeof updater === 'function'
                ? updater({ pageIndex: serverPage - 1, pageSize: pageSize })
                : updater;
              setServerPage(newPagination.pageIndex + 1);
              if (newPagination.pageSize !== pageSize) {
                setPageSize(newPagination.pageSize);
                setServerPage(1);
              }
            }}
            pageSize={pageSize}
            onPageSizeChange={handlePageSizeChange}
          />
          <div className="text-xs italic text-gray-500 mt-4">
            Showing {((serverPage - 1) * pageSize) + 1}–{Math.min(serverPage * pageSize, totalResults)} of {totalResults.toLocaleString()} results
            {selectedOverallCategory !== 'Overall' && (
              <>
                for category <strong>{selectedOverallCategory}</strong>{' '}
              </>
            )}
            {(searchQuery ||
              selectedOverallCategory !== 'Overall' ||
              selectedTraderTags.length > 0 ||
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
            {selectedTraderTags.length > 0 && (
              <>
                {' '}
                with trader tag: <strong>{selectedTraderTags[0]}</strong>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default Dashboard;
