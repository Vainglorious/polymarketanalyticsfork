'use client';

import React, { useState, useEffect } from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { StarIcon, Loader2 } from 'lucide-react';
import { TagMarkets } from '@/components/ui/Tags/TagMarkets';
import { TagPositions } from '@/components/ui/Tags/TagPositions';
import { TagStats } from '@/components/ui/Tags/TagStats';
import { TagWinnersLosers } from '@/components/ui/Tags/TagWinnersLosers';
import { usePolymarketData } from '@/context/DataContext';
import { usePrivy } from '@privy-io/react-auth';
import { usePathname, useRouter } from 'next/navigation';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { CategoryLeaderboardColumns } from '@/components/ui/Traders/CategoryLeaderboardColumns';

type Props = {
  params: {
    tag: string;
  };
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
const VALID_TAG_TABS = ['markets', 'traders', 'positions', 'winners'];

export default function TagPageClient({ params }: Props) {
  const [sortingStates, setSortingStates] = useState({
    markets: [{ id: 'total_open_interest', desc: true }] as SortingState,
    positions: [{ id: 'overall_gain_usd', desc: true }] as SortingState,
    traders: [{ id: 'overall_gain', desc: true }] as SortingState
  });

  const router = useRouter();
  const pathname = usePathname();

  // Function to get tab from hash or default
  const getTabFromHash = () => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.substring(1);
      if (VALID_TAG_TABS.includes(hash)) {
        return hash;
      }
    }
    return 'markets'; // Default tab
  };

  const [activeTab, setActiveTab] = useState<string>(getTabFromHash);
  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(
    new Set(['markets'])
  );
  const [pageSize, setPageSize] = useState<number>(10);

  // Effect to set initial tab based on hash after mount
  useEffect(() => {
    const tab = getTabFromHash();
    setActiveTab(tab);
    setLoadedTabs((prev) => new Set([...prev, tab]));
  }, [pathname]);

  // Ensure markets are sorted by open_interest by default
  useEffect(() => {
    setSortingStates((prev) => ({
      ...prev,
      markets: [{ id: 'total_open_interest', desc: true }]
    }));
  }, []);

  // Handler to update state and URL hash
  const handleTabChange = (value: string) => {
    if (VALID_TAG_TABS.includes(value)) {
      setActiveTab(value);
      setLoadedTabs((prev) => new Set([...prev, value]));
      router.push(`${pathname}#${value}`, { scroll: false });
    }
  };

  const decodedTag = decodeURIComponent(params.tag);
  const {
    tagPositionsQuery,
    updateFavorite,
    isUpdatingFavorite,
    tagDataQuery,
    marketStatsQuery,
    tradersByTagQuery
  } = usePolymarketData();

  const [showDialog, setShowDialog] = useState(false);
  const { authenticated, login } = usePrivy();

  // Get tag data with favorite status, enabling the query
  const { data: tagData } = tagDataQuery(true);

  // Simple check for favorite status
  const isFavorite = React.useMemo(() => {
    return tagData?.some(
      (tag: any) => tag.tag === decodedTag && tag.isFavorite
    );
  }, [tagData, decodedTag]);

  const handleFavoriteClick = async () => {
    if (!authenticated) {
      setShowDialog(true);
      return;
    }

    try {
      await updateFavorite({
        tagName: decodedTag,
        isFavorite: !isFavorite
      });
    } catch (error) {
      console.error('Error updating favorite:', error);
    }
  };

  const {
    data: marketStatsData = [],
    isLoading: isLoadingStats,
    isError: isMarketDataError
  } = marketStatsQuery({ tag: decodedTag });

  // Only query positions data if the positions, traders, or winners tabs have been viewed
  const shouldFetchPositions =
    loadedTabs.has('positions') || loadedTabs.has('winners');

  const {
    data: positionsData = [],
    isLoading: isLoadingPositions,
    isError: isPositionsError
  } = tagPositionsQuery(decodedTag, { enabled: shouldFetchPositions });

  // Fetch traders by tag data
  const {
    data: tradersByCategoryData = [],
    isLoading: isLoadingTradersByCategory
  } = tradersByTagQuery(
    decodedTag,
    sortingStates.traders.length > 0 ? sortingStates.traders[0] : undefined,
    activeTab === 'traders' && loadedTabs.has('traders')
  );

  const positions = positionsData || [];

  // Show error state if any of the queries fail
  const showError =
    isMarketDataError || (shouldFetchPositions && isPositionsError);

  const handleMarketsSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSortingStates((prev) => ({
      ...prev,
      markets: typeof updater === 'function' ? updater(prev.markets) : updater
    }));
  };

  const handlePositionsSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSortingStates((prev) => ({
      ...prev,
      positions:
        typeof updater === 'function' ? updater(prev.positions) : updater
    }));
  };

  const handleTradersSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSortingStates((prev) => ({
      ...prev,
      traders: typeof updater === 'function' ? updater(prev.traders) : updater
    }));
  };

  return (
    <main>
      <div className="flex-grow bg-[#1652f0]">
        <div className="max-w-7xl mx-auto pt-4 sm:px-6 lg:px-8">
          <div className="px-4 py-2 sm:px-0">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 mb-6">
              <div className="col-span-1 sm:col-span-8">
                <div className="flex items-center gap-4">
                  <h2 className="text-4xl font-display text-white mb-2">
                    {decodedTag}
                  </h2>
                  <button
                    onClick={handleFavoriteClick}
                    disabled={isUpdatingFavorite}
                    className="p-1 hover:bg-white/10 rounded-full"
                  >
                    {isUpdatingFavorite ? (
                      <Loader2 className="h-6 w-6 animate-spin text-white" />
                    ) : isFavorite ? (
                      <StarIcon className="h-6 w-6 text-yellow-500 fill-yellow-500 drop-shadow-[0_0_4px_rgba(234,179,8,0.5)]" />
                    ) : (
                      <StarIcon className="h-6 w-6 text-white" />
                    )}
                  </button>
                </div>
                {showError ? (
                  <div className="text-red-500">
                    Error loading data. Please try again later.
                  </div>
                ) : (
                  <TagStats
                    marketStats={marketStatsData}
                    positions={positions}
                    isLoadingStats={isLoadingStats}
                    isLoadingPositions={isLoadingPositions}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow">
        <div className="max-w-7xl mx-auto pt-0 pb-16 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <Tabs
              value={activeTab}
              className="w-full"
              onValueChange={handleTabChange}
            >
              <div className="flex justify-start mb-6">
                <TabsList className="relative bg-white border border-gray-200">
                  <TabsTrigger value="markets">Markets</TabsTrigger>
                  {/* <TabsTrigger value="traders">Traders</TabsTrigger> */}
                  <TabsTrigger value="positions">Positions</TabsTrigger>
                  <TabsTrigger value="winners">Winners & Losers</TabsTrigger>
                </TabsList>
              </div>

              {showError ? (
                <div className="text-red-500">
                  Error loading data. Please try again later.
                </div>
              ) : (
                <>
                  <TabsContent value="markets">
                    <TagMarkets
                      tag={decodedTag}
                      isLoadingStats={isLoadingStats}
                      marketsSorting={sortingStates.markets}
                      setMarketsSorting={handleMarketsSortingChange}
                    />
                  </TabsContent>

                  <TabsContent value="positions">
                    {!loadedTabs.has('positions') ? null : (
                      <TagPositions
                        positions={positions}
                        isLoadingPositions={isLoadingPositions}
                        positionsSorting={sortingStates.positions}
                        setPositionsSorting={handlePositionsSortingChange}
                      />
                    )}
                  </TabsContent>

                  <TabsContent value="traders">
                    {!loadedTabs.has('traders') ? null : (
                      <div>
                        <h2 className="text-2xl font-display mb-6 text-gray-800 border-b pb-2 border-gray-200">
                          Top Traders
                        </h2>
                        <DataTable
                          columns={CategoryLeaderboardColumns}
                          data={tradersByCategoryData?.data || []}
                          sorting={sortingStates.traders}
                          onSortingChange={handleTradersSortingChange}
                          pageSize={pageSize}
                          onPageSizeChange={setPageSize}
                          isLoading={isLoadingTradersByCategory}
                        />
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="winners">
                    {!loadedTabs.has('winners') ? null : (
                      <TagWinnersLosers
                        positions={positions}
                        isLoading={isLoadingPositions}
                        tag={decodedTag}
                      />
                    )}
                  </TabsContent>
                </>
              )}
            </Tabs>
          </div>
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Sign in required</DialogTitle>
            <DialogDescription>
              You need to sign in to favorite tags.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" onClick={() => login()}>
              Sign In
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
