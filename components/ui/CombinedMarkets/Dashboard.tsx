'use client';

import React, { useState, useEffect } from 'react';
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
}

export function Dashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    combinedMarketsQuery,
    saveCombinedMarketView,
    savedCombinedViewsQuery,
    deleteCombinedMarketView
  } = usePolymarketData();
  const { authenticated, login } = usePrivy();
  const [showDialog, setShowDialog] = React.useState(false);

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([
    'Active'
  ]);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'source', desc: true }
  ]);
  const [pageSize, setPageSize] = useState(20);
  const [selectedView, setSelectedView] = useState<string | null>(null);
  const [toastState, setToastState] = useState<
    'initial' | 'naming' | 'loading' | 'success'
  >('initial');

  const savedViews = savedCombinedViewsQuery.data || [];

  // Memoize the columns to prevent unnecessary re-renders
  const columns = React.useMemo(() => DashboardColumns(), []);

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
        setPageSize(view.filters.pageSize || 50);
      }
    } else {
      // Set default values when no view is selected
      setSorting([{ id: 'source', desc: true }]);
      setSelectedStatuses(['Active']);
      setSelectedSources([]);
      setPageSize(20);
    }
  }, [searchParams, savedViews]);

  // Use search tags instead of a single query
  const [searchTags, setSearchTags] = useState<string[]>(() => {
    const query = searchParams.get('q');
    // Preserve the operators in the URL
    return query ? query.split(',').filter(Boolean) : [];
  });

  // Update the URL when search tags change
  useEffect(() => {
    // Only update after initial render to avoid clearing URL on mount
    const searchQuery = searchTags.join(',');

    // Create new URLSearchParams object
    const params = new URLSearchParams(searchParams);

    // Update or remove the 'q' parameter
    if (searchQuery) {
      params.set('q', searchQuery);
    } else {
      params.delete('q');
    }

    // Update the URL without refreshing the page
    router.push(`?${params.toString()}`, { scroll: false });
  }, [searchTags, router, searchParams]);

  // Use the combinedMarketsQuery from DataContext
  const { data: marketData = [], isLoading } = combinedMarketsQuery(
    searchTags.length > 0 ? searchTags.join(',') : undefined,
    selectedStatuses.length > 0 ? selectedStatuses : undefined,
    selectedSources.length > 0 ? selectedSources : undefined
  );

  // Get all unique sources for filtering
  const allSources = React.useMemo(() => {
    const sourceSet = new Set<string>();
    marketData.forEach((market: CombinedMarketData) => {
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
  }, [marketData]);

  // Get all unique statuses for filtering
  const allStatuses = React.useMemo(() => {
    const statusSet = new Set<string>();
    marketData.forEach((market: CombinedMarketData) => {
      if (market.market_status) {
        statusSet.add(market.market_status);
      }
    });
    return Array.from(statusSet).sort();
  }, [marketData]);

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

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
      <div>
        <div className="mb-6">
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
                  value={selectedView || 'default'}
                  onValueChange={(value) => {
                    if (value === 'default') {
                      setSelectedView(null);
                      setSearchTags([]);
                      setSelectedStatuses([]);
                      setSelectedSources([]);
                      setSorting([{ id: 'source', desc: true }]);
                      setPageSize(20);
                      router.push('/combined-markets');
                    } else {
                      setSelectedView(value);
                      const view = savedCombinedViewsQuery.data?.find(
                        (v: SavedCombinedMarketView) =>
                          v.id.toString() === value
                      );
                      if (view) {
                        setSearchTags(view.filters.searchTags || []);
                        setSelectedStatuses(
                          view.filters.selectedStatuses || []
                        );
                        setSelectedSources(view.filters.selectedSources || []);
                        setSorting(
                          view.filters.sorting || [{ id: 'source', desc: true }]
                        );
                        setPageSize(view.filters.pageSize || 20);
                        router.push(`/combined-markets?view=${value}`);
                      }
                    }
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a view" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default View</SelectItem>
                    {savedCombinedViewsQuery.data?.map((view) => (
                      <SelectItem key={view.id} value={view.id.toString()}>
                        {view.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedView && selectedView !== 'default' && (
                  <Button
                    variant="outline"
                    size="icon"
                    className="hover:text-red-500 hover:border-red-500 text-gray-500"
                    onClick={() => {
                      if (selectedView) {
                        deleteCombinedMarketView(Number(selectedView));
                        setSelectedView(null);
                        setSearchTags([]);
                        setSelectedStatuses([]);
                        setSelectedSources([]);
                        setSorting([{ id: 'source', desc: true }]);
                        setPageSize(20);
                        router.push('/combined-markets');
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
                  setSearchTags([]);
                  setSelectedStatuses([]);
                  setSelectedSources([]);
                  setSorting([{ id: 'source', desc: true }]);
                  setPageSize(20);
                  router.push('/combined-markets');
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
            data={marketData}
            sorting={sorting}
            onSortingChange={setSorting}
            pageSize={pageSize}
            isLoading={isLoading}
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
