'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '@/components/ui/CombinedMarkets/DashboardColumns';
import StatusFilter from '@/components/ui/CombinedMarkets/StatusFilter';
import SourceFilter from '@/components/ui/CombinedMarkets/SourceFilter';
import TagsInput from '@/components/ui/Search/TagsInput';
import { useRouter, useSearchParams } from 'next/navigation';
import { usePolymarketData } from '@/context/DataContext';
import { Loader2, Save, Check, X, Trash, FilterX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePrivy } from '@privy-io/react-auth';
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
import { SavedCombinedMarketView } from '@/utils/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList
} from 'recharts';
import Image from 'next/image';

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

interface CombinedMarketData {
  event_id: string;
  market_id: string;
  event_title: string;
  market_title: string;
  event_start_date: string;
  event_end_date: string;
  market_status: string;
  outcome_1_title: string;
  outcome_2_title: string;
  outcome_1_price: number;
  outcome_2_price: number;
  event_tags: string[];
  event_icon: string;
  event_slug: string;
  source: string;
  market_volume: number;
  market_open_interest: number;
}

// Simple currency formatting function (replace with your actual one if available)
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

// Custom Tick Component for Y-Axis Logos
const CustomYAxisTick = (props: any) => {
  const { x, y, payload } = props;
  const logoSize = 20;
  const adjustedX = 2; // Further reduced X position to minimize space

  let logoSrc = '';
  let logoWidth = logoSize;
  if (payload.value === 'Polymarket') {
    logoSrc = '/polymarket-logo.png';
    logoWidth = logoSize * 4; // Wider Polymarket logo
  } else if (payload.value === 'Kalshi') {
    logoSrc = '/kalshi.svg';
    logoWidth = logoSize * 2; // Kalshi logo aspect ratio
  }

  if (logoSrc) {
    return (
      <g transform={`translate(${adjustedX},${y - logoSize / 2})`}>
        <image href={logoSrc} height={logoSize} width={logoWidth} />
      </g>
    );
  }

  return null;
};

export function Dashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    combinedMarketsQuery,
    saveCombinedMarketView,
    deleteCombinedMarketView,
    savedCombinedViewsQuery,
    combinedMarketsQuery: usePolymarketDataCombinedMarketsQuery
  } = usePolymarketData();
  const { authenticated, login } = usePrivy();
  const [showDialog, setShowDialog] = React.useState(false);
  const { data: savedViews = [], isLoading: isSavedViewsLoading } =
    savedCombinedViewsQuery(true);

  // Memoize the columns to prevent unnecessary re-renders
  const columns = React.useMemo(() => DashboardColumns(), []);

  const [sorting, setSorting] = useState<SortingState>(() => {
    const viewId = searchParams.get('view');
    if (viewId && savedViews) {
      const view = savedViews.find(
        (v: SavedCombinedMarketView) => v.id.toString() === viewId
      );
      return (
        view?.filters.sorting || [{ id: 'market_open_interest', desc: true }]
      );
    }
    return [{ id: 'market_open_interest', desc: true }];
  });

  const [searchTags, setSearchTags] = useState<string[]>(() => {
    const viewId = searchParams.get('view');
    if (viewId && savedViews) {
      const view = savedViews.find(
        (v: SavedCombinedMarketView) => v.id.toString() === viewId
      );
      return view?.filters.searchTags || [];
    }
    const query = searchParams.get('q');
    return query ? query.split(',').filter(Boolean) : [];
  });

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(() => {
    const viewId = searchParams.get('view');
    if (viewId && savedViews) {
      const view = savedViews.find(
        (v: SavedCombinedMarketView) => v.id.toString() === viewId
      );
      return view?.filters.selectedStatuses || ['Active'];
    }
    return ['Active'];
  });

  const [selectedSources, setSelectedSources] = useState<string[]>(() => {
    const viewId = searchParams.get('view');
    if (viewId && savedViews) {
      const view = savedViews.find(
        (v: SavedCombinedMarketView) => v.id.toString() === viewId
      );
      return view?.filters.selectedSources || [];
    }
    return [];
  });

  const [pageSize, setPageSize] = useState(() => {
    const viewId = searchParams.get('view');
    if (viewId && savedViews) {
      const view = savedViews.find(
        (v: SavedCombinedMarketView) => v.id.toString() === viewId
      );
      return view?.filters.pageSize || 20;
    }
    return 20;
  });

  const [toastState, setToastState] = useState<
    'initial' | 'naming' | 'loading' | 'success'
  >('initial');

  // Update URL when filters change
  useEffect(() => {
    // Skip URL update from filter changes when we're initially loading a view
    // or if we're performing a direct action like clear filters
    if (searchParams.has('view')) {
      return;
    }

    // Create a reference object for the current search params
    const currentParams = Object.fromEntries(searchParams.entries());

    // Create new parameters
    const params = new URLSearchParams();

    const searchQuery = searchTags.join(',');
    if (searchQuery) {
      params.set('q', searchQuery);
    }

    const statusFilter = selectedStatuses.join(',');
    if (statusFilter && statusFilter !== 'Active') {
      params.set('statusFilter', statusFilter);
    }

    const sourcesFilter = selectedSources.join(',');
    if (sourcesFilter) {
      params.set('sources', sourcesFilter);
    }

    if (
      sorting.length > 0 &&
      JSON.stringify(sorting) !==
        JSON.stringify([{ id: 'market_open_interest', desc: true }])
    ) {
      params.set('sort', JSON.stringify(sorting));
    }

    // Only update URL if parameters have actually changed
    const newParams = Object.fromEntries(params.entries());
    if (JSON.stringify(currentParams) !== JSON.stringify(newParams)) {
      router.push(
        `/polymarket-vs-kalshi${params.toString() ? '?' + params.toString() : ''}`,
        {
          scroll: false
        }
      );
    }
  }, [
    searchTags,
    selectedStatuses,
    selectedSources,
    sorting,
    router,
    searchParams
  ]);

  // Handle view changes
  useEffect(() => {
    const viewId = searchParams.get('view');
    if (viewId && savedViews) {
      const view = savedViews.find(
        (v: SavedCombinedMarketView) => v.id.toString() === viewId
      );
      if (view) {
        setSorting(view.filters.sorting);
        setSearchTags(view.filters.searchTags || []);
        setSelectedStatuses(view.filters.selectedStatuses || ['Active']);
        setSelectedSources(view.filters.selectedSources || []);
        setPageSize(view.filters.pageSize || 20);
      }
    }
  }, [searchParams, savedViews]);

  const { data: fetchedMarketData = [], isLoading: marketDataLoading } =
    usePolymarketDataCombinedMarketsQuery(
      undefined,
      selectedStatuses.length > 0 ? selectedStatuses : undefined,
      selectedSources.length > 0 ? selectedSources : undefined
    );

  // Apply client-side filtering based on searchTags with OR override logic
  const clientFilteredMarketData = React.useMemo(() => {
    if (searchTags.length === 0) return fetchedMarketData;

    // Group tags by operator
    const andTags = searchTags
      .filter((tag) => tag.startsWith('+'))
      .map((tag) => tag.substring(1).toLowerCase());
    const orTags = searchTags
      .filter((tag) => tag.startsWith('|'))
      .map((tag) => tag.substring(1).toLowerCase());
    const notTags = searchTags
      .filter((tag) => tag.startsWith('-'))
      .map((tag) => tag.substring(1).toLowerCase());

    return fetchedMarketData.filter((market: CombinedMarketData) => {
      const marketTitleLower = market.market_title.toLowerCase();
      const eventTitleLower = market.event_title.toLowerCase();
      const eventTagsLower = (market.event_tags || []).map((tag) =>
        tag.toLowerCase()
      );

      // Helper function to check if a term matches title or tags
      const matchesTerm = (term: string) => {
        return (
          marketTitleLower.includes(term) ||
          eventTitleLower.includes(term) ||
          eventTagsLower.some((tag) => tag.includes(term))
        );
      };

      // If any OR tags exist, use only OR logic (ignore AND tags)
      let matches;
      if (orTags.length > 0) {
        matches = orTags.some((tag) => matchesTerm(tag));
      } else {
        matches =
          andTags.length === 0 || andTags.every((tag) => matchesTerm(tag));
      }
      // NOT tags always apply
      const matchesNot =
        notTags.length === 0 || !notTags.some((tag) => matchesTerm(tag));

      return matches && matchesNot;
    });
  }, [fetchedMarketData, searchTags]);

  // Calculate aggregate metrics and prepare data for charts based on client-filtered data
  const { marketChartData, volumeChartData, oiChartData, totalMetrics } =
    useMemo(() => {
      let polymarketCount = 0;
      let kalshiCount = 0;
      let polymarketVolume = 0;
      let kalshiVolume = 0;
      let polymarketOpenInterest = 0;
      let kalshiOpenInterest = 0;

      clientFilteredMarketData.forEach((market: CombinedMarketData) => {
        const sourceLower = market.source?.toLowerCase();
        const volume = market.market_volume || 0;
        const openInterest = market.market_open_interest || 0;

        if (sourceLower === 'polymarket') {
          polymarketCount++;
          polymarketVolume += volume;
          polymarketOpenInterest += openInterest;
        } else if (sourceLower === 'kalshi') {
          kalshiCount++;
          kalshiVolume += volume;
          kalshiOpenInterest += openInterest;
        }
      });

      // Separate data for each chart
      const marketChartData = [
        {
          name: 'Polymarket',
          value: polymarketCount
        },
        {
          name: 'Kalshi',
          value: kalshiCount
        }
      ];
      const volumeChartData = [
        {
          name: 'Polymarket',
          value: polymarketVolume
        },
        {
          name: 'Kalshi',
          value: kalshiVolume
        }
      ];
      const oiChartData = [
        {
          name: 'Polymarket',
          value: polymarketOpenInterest
        },
        {
          name: 'Kalshi',
          value: kalshiOpenInterest
        }
      ];

      const totalMetrics = {
        totalCount: polymarketCount + kalshiCount,
        totalVolume: polymarketVolume + kalshiVolume,
        totalOpenInterest: polymarketOpenInterest + kalshiOpenInterest
      };

      return { marketChartData, volumeChartData, oiChartData, totalMetrics };
    }, [clientFilteredMarketData]);

  // Get all unique sources for filtering from the client-filtered data
  const allSources = React.useMemo(() => {
    const sourceSet = new Set<string>();
    clientFilteredMarketData.forEach((market: CombinedMarketData) => {
      if (market.source) {
        sourceSet.add(market.source);
      }
    });
    // Custom sort to prioritize Polymarket above Kalshi
    return Array.from(sourceSet).sort((a, b) => {
      if (a.toLowerCase() === 'polymarket') return -1;
      if (b.toLowerCase() === 'polymarket') return 1;
      if (a.toLowerCase() === 'kalshi') return -1;
      if (b.toLowerCase() === 'kalshi') return 1;
      return a.localeCompare(b);
    });
  }, [clientFilteredMarketData]);

  // Get all unique statuses for filtering from the client-filtered data
  const allStatuses = React.useMemo(() => {
    const statusSet = new Set<string>();
    clientFilteredMarketData.forEach((market: CombinedMarketData) => {
      if (market.market_status) {
        statusSet.add(market.market_status);
      }
    });
    return Array.from(statusSet).sort();
  }, [clientFilteredMarketData]);

  const handleSaveView = async (name: string) => {
    if (!authenticated) {
      setShowDialog(true);
      return;
    }

    const currentFilters = {
      sorting,
      searchTags,
      selectedStatuses,
      selectedSources,
      pageSize
    };

    try {
      setToastState('loading');
      await saveCombinedMarketView({ name, filters: currentFilters });
      setToastState('success');
      setTimeout(() => setToastState('initial'), 2000);
    } catch (error) {
      console.error('Failed to save view:', error);
      setToastState('initial');
    }
  };

  const formatNumber = (value: number) => value.toLocaleString();
  const formatCurrencyTooltip = (value: number) => formatCurrency(value);

  // Custom formatter for labels to ensure consistency and fit
  const formatLabelValue = (value: number, isCount = false) => {
    let formattedValue;

    if (value >= 1000000000) {
      formattedValue = `${(value / 1000000000).toFixed(1)}B`;
    } else if (value >= 1000000) {
      formattedValue = `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      formattedValue = `${(value / 1000).toFixed(1)}K`;
    } else {
      formattedValue = value.toFixed(1);
    }

    // Remove .0 for market counts
    if (isCount && formattedValue.endsWith('.0')) {
      formattedValue = formattedValue.replace('.0', '');
    }

    return `${isCount ? '' : '$'}${formattedValue}`;
  };

  const barColors: { [key: string]: string } = {
    Polymarket: '#3b82f6',
    Kalshi: '#10b981'
  };

  const newBarSize = 30;
  const chartLeftMargin = 50; // Further reduced margin to minimize space

  return (
    <section className="w-full max-w-7xl">
      <div>
        {/* Aggregate Metrics Charts */}
        <div className="grid gap-6 md:grid-cols-3 mb-6 -mt-2">
          {/* Market Count Chart */}
          <div className="p-4 border rounded-lg shadow-sm">
            <h3 className="text-sm font-medium text-center mb-1 text-gray-700">
              Market Count
            </h3>
            <p className="text-center text-lg font-bold mb-3 text-gray-800">
              {totalMetrics.totalCount.toLocaleString()}
            </p>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart
                data={marketChartData}
                layout="vertical"
                margin={{ top: 5, right: 60, left: chartLeftMargin, bottom: 5 }}
                barCategoryGap="20%"
              >
                <XAxis type="number" hide={true} />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  width={chartLeftMargin - 10}
                  tick={<CustomYAxisTick />}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(230, 230, 230, 0.5)' }}
                  formatter={formatNumber}
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '4px',
                    padding: '4px 8px'
                  }}
                />
                <Bar dataKey="value" barSize={newBarSize} radius={[4, 4, 4, 4]}>
                  {marketChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[entry.name]} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    formatter={(value: number) => formatLabelValue(value, true)}
                    style={{ fontSize: '10px', fill: '#374151' }}
                    offset={8}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Volume Chart */}
          <div className="p-4 border rounded-lg shadow-sm">
            <h3 className="text-sm font-medium text-center mb-1 text-gray-700">
              Total Volume
            </h3>
            <p className="text-center text-lg font-bold mb-3 text-gray-800">
              {formatCurrency(totalMetrics.totalVolume)}
            </p>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart
                data={volumeChartData}
                layout="vertical"
                margin={{ top: 5, right: 60, left: chartLeftMargin, bottom: 5 }}
                barCategoryGap="20%"
              >
                <XAxis type="number" hide={true} />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  width={chartLeftMargin - 10}
                  tick={<CustomYAxisTick />}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(230, 230, 230, 0.5)' }}
                  formatter={formatCurrencyTooltip}
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '4px',
                    padding: '4px 8px'
                  }}
                />
                <Bar dataKey="value" barSize={newBarSize} radius={[4, 4, 4, 4]}>
                  {volumeChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[entry.name]} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    formatter={(value: number) => formatLabelValue(value)}
                    style={{ fontSize: '10px', fill: '#374151' }}
                    offset={8}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Open Interest Chart */}
          <div className="p-4 border rounded-lg shadow-sm">
            <h3 className="text-sm font-medium text-center mb-1 text-gray-700">
              Total Open Interest
            </h3>
            <p className="text-center text-lg font-bold mb-3 text-gray-800">
              {formatCurrency(totalMetrics.totalOpenInterest)}
            </p>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart
                data={oiChartData}
                layout="vertical"
                margin={{ top: 5, right: 60, left: chartLeftMargin, bottom: 5 }}
                barCategoryGap="20%"
              >
                <XAxis type="number" hide={true} />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  width={chartLeftMargin - 10}
                  tick={<CustomYAxisTick />}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(230, 230, 230, 0.5)' }}
                  formatter={formatCurrencyTooltip}
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '4px',
                    padding: '4px 8px'
                  }}
                />
                <Bar dataKey="value" barSize={newBarSize} radius={[4, 4, 4, 4]}>
                  {oiChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[entry.name]} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    formatter={(value: number) => formatLabelValue(value)}
                    style={{ fontSize: '10px', fill: '#374151' }}
                    offset={8}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-display text-gray-800 border-b pb-2 border-gray-200 mb-4 mt-6">
            Browse Markets
          </h2>
          <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <TagsInput
                tags={searchTags}
                onTagsChange={setSearchTags}
                placeholder="Search terms..."
                className="w-full"
              />
              <div className="mt-2 text-xs text-gray-500">
                Click on a search term to cycle through AND (+), OR (|), NOT (-)
                operators.
              </div>
            </div>
            <div>
              <SourceFilter
                sources={allSources}
                selectedSources={selectedSources}
                onSelect={setSelectedSources}
                className="w-full"
              />
            </div>
            <div>
              <StatusFilter
                selectedStatuses={selectedStatuses}
                onSelect={setSelectedStatuses}
                availableStatuses={allStatuses}
                className="w-full"
              />
            </div>
            {authenticated && (
              <div className="flex gap-2">
                <Select
                  value={searchParams.get('view') || 'all'}
                  onValueChange={(value) => {
                    if (value === 'all') {
                      // Reset to default values before updating URL
                      setSorting([{ id: 'market_open_interest', desc: true }]);
                      setSearchTags([]);
                      setSelectedStatuses(['Active']);
                      setSelectedSources([]);
                      setPageSize(20);

                      // Clear all URL params
                      router.push('/polymarket-vs-kalshi');
                    } else {
                      const view = savedViews?.find(
                        (v: SavedCombinedMarketView) =>
                          v.id.toString() === value
                      );
                      if (view) {
                        // Set the states before updating URL
                        setSorting(view.filters.sorting);
                        setSearchTags(view.filters.searchTags || []);
                        setSelectedStatuses(
                          view.filters.selectedStatuses || ['Active']
                        );
                        setSelectedSources(view.filters.selectedSources || []);
                        setPageSize(view.filters.pageSize || 20);

                        // Update URL params
                        router.push(`/polymarket-vs-kalshi?view=${value}`);
                      }
                    }
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a view" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Markets</SelectItem>
                    {savedViews?.map((view: SavedCombinedMarketView) => (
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
                          deleteCombinedMarketView(Number(viewId));
                          const params = new URLSearchParams();
                          params.delete('view');
                          params.delete('q');
                          params.delete('statusFilter');
                          params.delete('sources');
                          params.delete('sort');
                          router.push(
                            `/polymarket-vs-kalshi?${params.toString()}`
                          );
                        }
                      }}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  )}
              </div>
            )}
            <div className="flex items-center gap-2">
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
              <Button
                variant="outline"
                className="hover:text-red-500 font-thin text-gray-500 hover:border-red-500"
                size="sm"
                onClick={() => {
                  // First update the states to default values
                  setSearchTags([]);
                  setSelectedStatuses(['Active']);
                  setSelectedSources([]);
                  setSorting([{ id: 'market_open_interest', desc: true }]);
                  setPageSize(20);

                  // Then reset the URL with no parameters
                  router.push('/polymarket-vs-kalshi');
                }}
              >
                <FilterX className="h-4 w-4" />
                Clear Filters
              </Button>
            </div>
          </div>
        </div>

        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="sm:max-w-[425px] rounded-xl border-2 border-card-foreground/8">
            <DialogHeader>
              <DialogTitle>Wanna save this View?</DialogTitle>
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

        <div>
          <DataTable
            columns={columns}
            data={clientFilteredMarketData}
            sorting={sorting}
            onSortingChange={setSorting}
            pageSize={pageSize}
            isLoading={marketDataLoading}
            onPageSizeChange={setPageSize}
          />
          <p className="mt-6 text-xs text-gray-500 italic">
            Note: Data is updated hourly.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
