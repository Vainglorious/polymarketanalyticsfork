'use client';

import React, { useState, useEffect } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2, Save, Check, X, Trash, FilterX } from 'lucide-react';
import { DashboardColumns } from './DashboardColumns';
import StatusFilter from '@/components/ui/Filters/StatusFilter';
import CategoryFilter from '@/components/ui/Filters/CategoryFilter';
import { usePolymarketData } from '@/context/DataContext';
import { MarketStats, SavedMarketView } from '@/utils/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams, useRouter } from 'next/navigation';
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
import TagsInput from '@/components/ui/Search/TagsInput';
import CreatorFilter from '@/components/ui/Filters/CreatorFilter';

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
  const { marketQuery, saveMarketView, savedViewsQuery, deleteMarketView } =
    usePolymarketData();
  const { data: markets, isLoading: isMarketsLoading } = marketQuery(true);
  const savedViews = savedViewsQuery(true).data || [];
  const { authenticated, login } = usePrivy();
  const [showDialog, setShowDialog] = React.useState(false);
  const [sorting, setSorting] = useState<SortingState>(() => {
    const sortParam = searchParams.get('sort');
    return sortParam
      ? JSON.parse(sortParam)
      : [{ id: 'total_open_interest', desc: true }];
  });
  const [searchTags, setSearchTags] = useState<string[]>(() => {
    const viewId = searchParams.get('view');
    if (viewId && savedViews) {
      const view = savedViews.find(
        (v: SavedMarketView) => v.id.toString() === viewId
      );
      return view?.filters.searchTags || [];
    }
    const query = searchParams.get('q');
    return query ? query.split(',').filter(Boolean) : [];
  });
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(
    searchParams.get('statusFilter')?.split(',').filter(Boolean) || []
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    searchParams.get('categories')?.split(',').filter(Boolean) || []
  );
  const [selectedCreators, setSelectedCreators] = useState<string[]>(
    searchParams.get('creators')?.split(',').filter(Boolean) || []
  );
  const [toastState, setToastState] = useState<
    'initial' | 'naming' | 'loading' | 'success'
  >('initial');
  const [pageSize, setPageSize] = useState(10);
  const [isSavedViewsModalOpen, setIsSavedViewsModalOpen] = useState(false);

  useEffect(() => {
    const viewId = searchParams.get('view');
    if (viewId && savedViews) {
      const view = savedViews.find(
        (v: SavedMarketView) => v.id.toString() === viewId
      );
      if (view) {
        setSorting(view.filters.sorting);
        setSearchTags(view.filters.searchTags);
        setSelectedStatuses(view.filters.selectedStatuses);
        setSelectedCategories(view.filters.selectedCategories);
        setSelectedCreators(view.filters.selectedCreators || []);
        setPageSize(view.filters.pageSize || 10);
      }
    }
  }, [searchParams, savedViews]);

  const allCategories = React.useMemo(() => {
    const categorySet = new Set<string>();
    if (markets) {
      markets.forEach((market: MarketStats) => {
        market.tags?.forEach((tag) => categorySet.add(tag));
      });
    }
    return Array.from(categorySet).sort();
  }, [markets]);

  const allCreators = React.useMemo(() => {
    const creatorSet = new Set<string>();
    if (markets) {
      markets.forEach((market: MarketStats) => {
        if (market.creator_name) {
          creatorSet.add(market.creator_name);
        }
      });
    }
    return Array.from(creatorSet).sort();
  }, [markets]);

  const filteredMarketStats = React.useMemo(() => {
    if (!markets) return [];
    return markets.filter((market: MarketStats) => {
      // First apply status and category filters
      const matchesStatus =
        selectedStatuses.length === 0 ||
        selectedStatuses.includes(market.closed ? 'Closed' : 'Active');
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.some((category) => market.tags?.includes(category));
      const matchesCreator =
        selectedCreators.length === 0 ||
        selectedCreators.includes(market.creator_name);

      if (!matchesStatus || !matchesCategory || !matchesCreator) return false;

      // Then apply search tag filters
      if (searchTags.length === 0) return true;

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

      const marketTitle = market.title.toLowerCase();
      const marketTags = market.tags?.map((tag) => tag.toLowerCase()) || [];

      // Helper function to check if a term matches either title or tags
      const matchesTerm = (term: string) => {
        return (
          marketTitle.includes(term) ||
          marketTags.some((tag) => tag.includes(term)) ||
          market.creator_name.toLowerCase().includes(term)
        );
      };

      // Check AND conditions
      const matchesAnd =
        andTags.length === 0 || andTags.every((tag) => matchesTerm(tag));

      // Check OR conditions
      const matchesOr =
        orTags.length === 0 || orTags.some((tag) => matchesTerm(tag));

      // Check NOT conditions
      const matchesNot =
        notTags.length === 0 || !notTags.some((tag) => matchesTerm(tag));

      return matchesAnd && matchesOr && matchesNot;
    });
  }, [
    markets,
    searchTags,
    selectedStatuses,
    selectedCategories,
    selectedCreators
  ]);

  useEffect(() => {
    if (searchParams.has('view')) {
      return;
    }

    const currentParams = Object.fromEntries(searchParams.entries());

    const params = new URLSearchParams();

    const searchQuery = searchTags.join(',');
    if (searchQuery) {
      params.set('q', searchQuery);
    }

    const statusFilter = selectedStatuses.join(',');
    if (statusFilter) {
      params.set('statusFilter', statusFilter);
    }

    const categoriesFilter = selectedCategories.join(',');
    if (categoriesFilter) {
      params.set('categories', categoriesFilter);
    }

    const creatorsFilter = selectedCreators.join(',');
    if (creatorsFilter) {
      params.set('creators', creatorsFilter);
    }

    if (
      sorting.length > 0 &&
      JSON.stringify(sorting) !==
        JSON.stringify([{ id: 'total_open_interest', desc: true }])
    ) {
      params.set('sort', JSON.stringify(sorting));
    }

    const newParams = Object.fromEntries(params.entries());
    if (JSON.stringify(currentParams) !== JSON.stringify(newParams)) {
      router.push(
        `/markets${params.toString() ? '?' + params.toString() : ''}`,
        {
          scroll: false
        }
      );
    }
  }, [
    searchTags,
    selectedStatuses,
    selectedCategories,
    selectedCreators,
    sorting,
    router,
    searchParams
  ]);

  const handleSaveView = async (name: string) => {
    if (!authenticated) {
      setShowDialog(true);
      return;
    }

    const currentFilters = {
      sorting,
      searchTags,
      selectedStatuses,
      selectedCategories,
      selectedCreators,
      pageSize
    };

    try {
      setToastState('loading');
      await saveMarketView({ name, filters: currentFilters });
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
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-1">
              <TagsInput
                tags={searchTags}
                onTagsChange={setSearchTags}
                placeholder="Search markets..."
                className="w-full"
              />
              <div className="mt-2 text-xs text-gray-500">
                Click on a search term to cycle through AND (+), OR (|), NOT (-)
                operators.
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <StatusFilter
                  selectedStatuses={selectedStatuses}
                  onSelect={setSelectedStatuses}
                  className="w-full"
                />
              </div>
              <div>
                <CategoryFilter
                  categories={allCategories}
                  selectedCategories={selectedCategories}
                  onSelect={setSelectedCategories}
                  className="w-full"
                />
              </div>
              <div>
                <CreatorFilter
                  creators={allCreators}
                  selectedCreators={selectedCreators}
                  onSelect={setSelectedCreators}
                  className="w-full"
                />
              </div>
            </div>
            {authenticated && (
              <div className="flex gap-2 items-center">
                <div className="w-[200px]">
                  <Select
                    value={searchParams.get('view') || 'all'}
                    onValueChange={(value) => {
                      if (value === 'all') {
                        const params = new URLSearchParams();
                        params.delete('view');
                        params.delete('q');
                        params.delete('statusFilter');
                        params.delete('categories');
                        params.delete('sort');
                        router.push(`/markets?${params.toString()}`);

                        setSorting([{ id: 'total_open_interest', desc: true }]);
                        setSearchTags([]);
                        setSelectedStatuses([]);
                        setSelectedCategories([]);
                        setSelectedCreators([]);
                        setPageSize(10);
                      } else {
                        const view = savedViews?.find(
                          (v: SavedMarketView) => v.id.toString() === value
                        );
                        if (view) {
                          const params = new URLSearchParams({
                            view: view.id.toString(),
                            q: view.filters.searchTags.join(','),
                            statusFilter:
                              view.filters.selectedStatuses.join(','),
                            categories:
                              view.filters.selectedCategories.join(','),
                            sort: JSON.stringify(view.filters.sorting)
                          });
                          if (view.filters.selectedCreators) {
                            params.set(
                              'creators',
                              view.filters.selectedCreators.join(',')
                            );
                          }
                          router.push(`/markets?${params.toString()}`);
                        }
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a view" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Markets</SelectItem>
                      {savedViews?.map((view) => (
                        <SelectItem key={view.id} value={view.id.toString()}>
                          {view.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {searchParams.get('view') &&
                  searchParams.get('view') !== 'all' && (
                    <Button
                      variant="outline"
                      size="icon"
                      className="hover:text-red-500 hover:border-red-500 text-gray-500"
                      onClick={() => {
                        const viewId = searchParams.get('view');
                        if (viewId) {
                          deleteMarketView(Number(viewId));
                          const params = new URLSearchParams();
                          params.delete('view');
                          params.delete('q');
                          params.delete('statusFilter');
                          params.delete('categories');
                          params.delete('sort');
                          router.push(`/markets?${params.toString()}`);
                        }
                      }}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  )}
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
                    setSelectedCategories([]);
                    setSelectedCreators([]);
                    setSorting([{ id: 'total_open_interest', desc: true }]);
                    setPageSize(10);
                    router.push('/markets');
                  }}
                >
                  <FilterX className="h-4 w-4" />
                  Clear Filters
                </Button>
              </div>
            )}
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
            columns={DashboardColumns()}
            data={filteredMarketStats}
            sorting={sorting}
            onSortingChange={setSorting}
            pageSize={pageSize}
            isLoading={isMarketsLoading}
            onPageSizeChange={setPageSize}
          />
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
