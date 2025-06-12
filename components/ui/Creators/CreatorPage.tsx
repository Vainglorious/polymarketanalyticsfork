'use client';

import React, { useState, useEffect } from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { StarIcon, Loader2 } from 'lucide-react';
import { CreatorMarkets } from '@/components/ui/Creators/CreatorMarkets';
import { CreatorPositions } from '@/components/ui/Creators/CreatorPositions';
import { CreatorWinnersLosers } from '@/components/ui/Creators/CreatorWinnersLosers';
import { CreatorStats } from '@/components/ui/Creators/CreatorStats';
import { usePolymarketData } from '@/context/DataContext';
import { usePrivy } from '@privy-io/react-auth';
import { usePathname, useRouter } from 'next/navigation';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useQueryClient } from '@tanstack/react-query';

type Props = {
  params: {
    creator: string;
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
      'hover:text-[#191919] hover:bg-gray-50',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#191919] focus-visible:ring-offset-0',
      'disabled:pointer-events-none disabled:opacity-50',
      'data-[state=active]:text-[#191919] data-[state=active]:font-semibold',
      'data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-[3px] data-[state=active]:after:bg-[#191919] data-[state=active]:after:rounded-b-sm',
      'data-[state=active]:bg-gradient-to-b data-[state=active]:from-[#191919]/10 data-[state=active]:to-[#191919]/5',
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
      'mt-6 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#191919] focus-visible:ring-offset-2',
      'animate-in fade-in-50 slide-in-from-bottom-1 duration-200',
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

// Define valid tabs for type safety and validation
const VALID_CREATOR_TABS = ['markets', 'traders', 'positions'];

export default function CreatorPageClient({ params }: Props) {
  const decodedCreator = decodeURIComponent(params.creator);
  const {
    creatorPositionsQuery,
    updateFavorite,
    isUpdatingFavorite,
    creatorDataQuery,
    marketStatsQuery
  } = usePolymarketData();

  const [showDialog, setShowDialog] = useState(false);
  const { authenticated, login } = usePrivy();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  // Function to get tab from hash or default
  const getTabFromHash = () => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.substring(1);
      if (VALID_CREATOR_TABS.includes(hash)) {
        return hash;
      }
    }
    return 'markets'; // Default tab
  };

  const [activeTab, setActiveTab] = useState<string>(getTabFromHash);
  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(
    new Set(['markets'])
  );

  // Effect to set initial tab based on hash after mount
  useEffect(() => {
    const tab = getTabFromHash();
    setActiveTab(tab);
    setLoadedTabs((prev) => new Set([...prev, tab]));
  }, [pathname]);

  // Get creator data with favorite status, enabling the query
  const { data: creatorData } = creatorDataQuery(true);

  // Simple check for favorite status
  const isFavorite = React.useMemo(() => {
    return creatorData?.some(
      (creator: any) =>
        creator.creator_name === decodedCreator && creator.isFavorite
    );
  }, [creatorData, decodedCreator]);

  const handleFavoriteClick = async () => {
    if (!authenticated) {
      setShowDialog(true);
      return;
    }

    try {
      await updateFavorite({
        creatorId: decodedCreator,
        isFavorite: !isFavorite
      });
    } catch (error) {
      console.error('Error updating favorite:', error);
    }
  };

  // Handler to update state and URL hash
  const handleTabChange = (value: string) => {
    if (VALID_CREATOR_TABS.includes(value)) {
      setActiveTab(value);
      setLoadedTabs((prev) => new Set([...prev, value]));
      router.push(`${pathname}#${value}`, { scroll: false });
    }
  };

  const {
    data: marketStatsData = [],
    isLoading: isLoadingStats,
    isError: isMarketDataError
  } = marketStatsQuery({ creator: decodedCreator });

  // Get creator details from the first market (all markets from same creator will have same creator details)
  const creatorDetails =
    marketStatsData.length > 0
      ? {
          creator_image: marketStatsData[0].creator_image,
          creator_url: marketStatsData[0].creator_url
        }
      : { creator_image: null, creator_url: null };

  // Only query positions data if the positions or traders tabs have been viewed
  const shouldFetchPositions =
    loadedTabs.has('positions') || loadedTabs.has('traders');

  const {
    data: positionsData = [],
    isLoading: isLoadingPositions,
    isError: isPositionsError
  } = creatorPositionsQuery(decodedCreator);

  // Extract positions array from response data
  const positions = positionsData?.data || [];

  // Only load positions data when the relevant tabs are active
  useEffect(() => {
    if (shouldFetchPositions && !positions.length && !isLoadingPositions) {
      queryClient.invalidateQueries({
        queryKey: ['creatorPositions', decodedCreator]
      });
    }
  }, [
    shouldFetchPositions,
    decodedCreator,
    positions.length,
    isLoadingPositions
  ]);

  const [sortingStates, setSortingStates] = useState({
    markets: [{ id: 'total_open_interest', desc: true }] as SortingState,
    positions: [{ id: 'overall_gain_usd', desc: true }] as SortingState
  });

  // Ensure markets are sorted by open_interest by default
  useEffect(() => {
    setSortingStates((prev) => ({
      ...prev,
      markets: [{ id: 'total_open_interest', desc: true }]
    }));
  }, []);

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

  return (
    <main>
      <div className="flex-grow bg-[#191919]">
        <div className="max-w-7xl mx-auto pt-4 sm:px-6 lg:px-8">
          <div className="px-4 py-2 sm:px-0">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 mb-6">
              <div className="col-span-1 sm:col-span-8">
                <div className="flex items-center gap-4">
                  {creatorDetails.creator_image && (
                    <img
                      src={creatorDetails.creator_image}
                      alt={decodedCreator}
                      className="h-12 w-12 sm:h-16 sm:w-16 rounded-full border-2 border-white flex-shrink-0"
                    />
                  )}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 flex-1">
                    <h2 className="text-3xl sm:text-4xl font-display text-white">
                      {decodedCreator}
                    </h2>
                    <div className="flex items-center gap-2">
                      {creatorDetails.creator_url && (
                        <a
                          href={creatorDetails.creator_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white/80 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-full"
                          title="View Twitter profile"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            fill="currentColor"
                            viewBox="0 0 16 16"
                          >
                            <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z" />
                          </svg>
                        </a>
                      )}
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
                  </div>
                </div>
                <CreatorStats
                  marketStats={marketStatsData}
                  positions={positions}
                  isLoadingStats={isLoadingStats}
                  isLoadingPositions={isLoadingPositions}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-white">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <Tabs
              value={activeTab}
              className="w-full"
              onValueChange={handleTabChange}
            >
              <div className="flex justify-start mb-6">
                <TabsList className="relative bg-white border border-gray-200">
                  <TabsTrigger value="markets">Markets</TabsTrigger>
                  <TabsTrigger value="traders">Traders</TabsTrigger>
                  <TabsTrigger value="positions">Positions</TabsTrigger>
                </TabsList>
              </div>

              {showError ? (
                <div className="text-red-500">
                  Error loading data. Please try again later.
                </div>
              ) : (
                <>
                  <TabsContent value="markets">
                    <CreatorMarkets
                      creator={decodedCreator}
                      isLoadingStats={isLoadingStats}
                      marketsSorting={sortingStates.markets}
                      setMarketsSorting={handleMarketsSortingChange}
                    />
                  </TabsContent>

                  <TabsContent value="traders">
                    {!loadedTabs.has('traders') ? null : (
                      <CreatorWinnersLosers
                        positions={positions}
                        isLoading={isLoadingPositions}
                        creator={decodedCreator}
                      />
                    )}
                  </TabsContent>

                  <TabsContent value="positions">
                    {!loadedTabs.has('positions') ? null : (
                      <CreatorPositions
                        positions={positions}
                        isLoadingPositions={isLoadingPositions}
                        isError={isPositionsError}
                        positionsSorting={sortingStates.positions}
                        setPositionsSorting={handlePositionsSortingChange}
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
              You need to sign in to favorite creators.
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
