'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Loader2, Filter, Search, FilterX, X } from 'lucide-react';
import { cn } from '@/utils';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { SortingState } from '@tanstack/react-table';
import { TransfersColumns } from './TransfersColumns';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '@/components/ui/accordion';
import RangeFilter from '@/components/ui/Filters/RangeFilter';
import { Checkbox } from '@/components/ui/checkbox';
import { usePolymarketData } from '@/context/DataContext';

// Define hardcoded min/max values
const HARDCODED_MIN_AMOUNT = 0;
const HARDCODED_MAX_AMOUNT = 10000000;

// Loading skeleton for table rows
const LoadingTable = () => {
  return (
    <div className="overflow-hidden border border-gray-200 rounded-lg">
      {/* Table Header */}
      <div className="border-b border-gray-200 bg-gray-50 py-3 px-4 grid grid-cols-5 gap-4">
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
              className="py-3 px-4 grid grid-cols-5 gap-4 items-center"
            >
              <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-6 w-16 bg-gray-200 rounded animate-pulse"></div>
              <div className="flex flex-col space-y-1">
                <div className="h-4 w-28 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-3 w-16 bg-gray-100 rounded animate-pulse"></div>
              </div>
              <div className="flex flex-col space-y-1">
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse ml-auto"></div>
                <div className="h-2 w-full bg-gray-100 rounded animate-pulse"></div>
              </div>
              <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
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

interface TransfersDashboardProps {
  activeTab: string;
}

export default function TransfersDashboard({
  activeTab
}: TransfersDashboardProps) {
  const [transfersSorting, setTransfersSorting] = useState<SortingState>([
    { id: 'block_timestamp', desc: true }
  ]);
  const [pageSize, setPageSize] = useState<number>(20);

  // Trader filter states
  const [traderQuery, setTraderQuery] = useState<string>('');
  const [traderOptions, setTraderOptions] = useState<Trader[]>([]);
  const [selectedTraders, setSelectedTraders] = useState<Trader[]>([]);
  const [appliedTraderIds, setAppliedTraderIds] = useState<string[]>([]);
  const [loadingTraders, setLoadingTraders] = useState<boolean>(false);
  const [showTraderDropdown, setShowTraderDropdown] = useState<boolean>(false);
  const [traderSearchTimeout, setTraderSearchTimeout] =
    useState<NodeJS.Timeout | null>(null);

  // Filter states
  const [areFiltersOpen, setAreFiltersOpen] = useState<boolean>(false);
  const [isFilterDirty, setIsFilterDirty] = useState<boolean>(false);

  // Transaction type filter
  const [txTypes, setTxTypes] = useState<string[]>([]);
  const [appliedTxTypes, setAppliedTxTypes] = useState<string[]>([]);

  // Range filter states for Amount
  const [amountRange, setAmountRange] = useState<[number, number]>([
    HARDCODED_MIN_AMOUNT,
    HARDCODED_MAX_AMOUNT
  ]);
  const [tempAmountRange, setTempAmountRange] = useState<[number, number]>([
    HARDCODED_MIN_AMOUNT,
    HARDCODED_MAX_AMOUNT
  ]);
  const [globalMinAmount, setGlobalMinAmount] =
    useState<number>(HARDCODED_MIN_AMOUNT);
  const [globalMaxAmount, setGlobalMaxAmount] =
    useState<number>(HARDCODED_MAX_AMOUNT);

  // Date range states
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [tempStartDate, setTempStartDate] = useState<string>('');
  const [tempEndDate, setTempEndDate] = useState<string>('');

  const { activityTransfersQuery, walletReady } = usePolymarketData();

  // Prepare params for activityTransfersQuery
  const transferParams = useMemo(() => {
    const trader_ids =
      appliedTraderIds.length > 0 ? appliedTraderIds.join(',') : undefined;
    const tx_type =
      appliedTxTypes.length > 0 ? appliedTxTypes.join(',') : undefined;
    const min_amount =
      amountRange[0] !== globalMinAmount ? amountRange[0] : undefined;
    const max_amount =
      amountRange[1] !== globalMaxAmount ? amountRange[1] : undefined;

    const sortBy =
      transfersSorting.length > 0 ? transfersSorting[0].id : undefined;
    const sortDesc =
      transfersSorting.length > 0 ? transfersSorting[0].desc : undefined;

    return {
      trader_id: trader_ids,
      tx_type,
      min_amount,
      max_amount,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      sortBy,
      sortDesc,
      limit: 1000 // Limit to 1000 for activity dashboard
    };
  }, [
    appliedTraderIds,
    appliedTxTypes,
    amountRange,
    startDate,
    endDate,
    transfersSorting,
    globalMinAmount,
    globalMaxAmount
  ]);

  // Fetch transfers using the query hook
  const {
    data: transfersData,
    isLoading: queryIsLoadingTransfers,
    isError: transfersError
  } = activityTransfersQuery(transferParams, activeTab === 'transfers');

  const transfers = useMemo(() => transfersData?.data || [], [transfersData]);

  // Combined loading state
  const isLoading =
    (activeTab === 'transfers' && !walletReady) || queryIsLoadingTransfers;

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
    const txTypesDirty = !arraysEqual(txTypes, appliedTxTypes);
    const amountRangeDirty =
      tempAmountRange[0] !== amountRange[0] ||
      tempAmountRange[1] !== amountRange[1];
    const dateRangeDirty =
      tempStartDate !== startDate || tempEndDate !== endDate;

    return tradersDirty || txTypesDirty || amountRangeDirty || dateRangeDirty;
  }, [
    selectedTraders,
    appliedTraderIds,
    txTypes,
    appliedTxTypes,
    tempAmountRange,
    amountRange,
    tempStartDate,
    startDate,
    tempEndDate,
    endDate
  ]);

  useEffect(() => {
    setIsFilterDirty(checkFilterDirty());
  }, [
    selectedTraders,
    txTypes,
    tempAmountRange,
    tempStartDate,
    tempEndDate,
    checkFilterDirty
  ]);

  const applyFilters = () => {
    setAppliedTraderIds(selectedTraders.map((t) => t.trader_id));
    setAppliedTxTypes(txTypes);
    setAmountRange(tempAmountRange);
    setStartDate(tempStartDate);
    setEndDate(tempEndDate);
    setAreFiltersOpen(false);
    setIsFilterDirty(false);
  };

  const clearFilters = () => {
    setSelectedTraders([]);
    setAppliedTraderIds([]);
    setTraderQuery('');
    setTxTypes([]);
    setAppliedTxTypes([]);
    setAmountRange([HARDCODED_MIN_AMOUNT, HARDCODED_MAX_AMOUNT]);
    setTempAmountRange([HARDCODED_MIN_AMOUNT, HARDCODED_MAX_AMOUNT]);
    setStartDate('');
    setEndDate('');
    setTempStartDate('');
    setTempEndDate('');
    setIsFilterDirty(false);
  };

  const handleTxTypeChange = (type: string) => {
    setTxTypes((prev) => {
      const isSelected = prev.includes(type);
      const newSelection = isSelected
        ? prev.filter((t) => t !== type)
        : [...prev, type];
      return newSelection;
    });
  };

  const hasRangeFilters = useCallback(() => {
    return (
      amountRange[0] !== globalMinAmount || amountRange[1] !== globalMaxAmount
    );
  }, [amountRange, globalMinAmount, globalMaxAmount]);

  const hasFilters = useMemo(
    () =>
      appliedTraderIds.length > 0 ||
      appliedTxTypes.length > 0 ||
      startDate !== '' ||
      endDate !== '' ||
      hasRangeFilters(),
    [appliedTraderIds, appliedTxTypes, startDate, endDate, hasRangeFilters]
  );

  const columns = useMemo(() => TransfersColumns(), []);

  const isTraderSelected = (traderId: string) =>
    selectedTraders.some((t) => t.trader_id === traderId);

  const removeTrader = (traderId: string) => {
    setSelectedTraders((prev) => {
      const newSelection = prev.filter((t) => t.trader_id !== traderId);
      return newSelection;
    });
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (showTraderDropdown) {
        const target = event.target as HTMLElement;
        const isOutsideDropdown = !target.closest('.trader-dropdown');
        if (isOutsideDropdown) {
          setShowTraderDropdown(false);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showTraderDropdown]);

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
      return newSelection;
    });
  };

  if (isLoading) {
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
                    {(selectedTraders.length > 0 || txTypes.length > 0) && (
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
                          {txTypes.map((type) => (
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
                      <div>
                        <h3 className="font-medium text-sm mb-1 text-gray-700">
                          Transaction Type
                        </h3>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="type-deposit"
                              checked={txTypes.includes('deposit')}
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
                              checked={txTypes.includes('withdrawal')}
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
                          value={tempStartDate}
                          onChange={(e) => setTempStartDate(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#191919]/50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={tempEndDate}
                          onChange={(e) => setTempEndDate(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#191919]/50"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <RangeFilter
                        min={globalMinAmount}
                        max={globalMaxAmount}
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
          <p className="text-xs text-gray-500 mt-3 italic">
            Note: Showing a limit of 1,000 transfers.
          </p>
        </>
      ) : (
        <div className="text-gray-600 text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p>
            {transfersError
              ? 'Error loading transfers. Please try again.'
              : 'No transfer data available.'}
          </p>
          {hasFilters && !transfersError && (
            <div className="mt-2">
              <button
                onClick={clearFilters}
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
