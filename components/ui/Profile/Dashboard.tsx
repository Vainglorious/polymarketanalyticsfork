'use client';
import { usePolymarketData } from '@/context/DataContext';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FavoriteTags } from './FavoriteTags';
import { FavoriteTraders } from './FavoriteTraders';
import { FavoritesMarkets } from './FavoriteMarkets';
import { FavoriteCreators } from './FavoriteCreators';
import { Loader2 } from 'lucide-react';
import { TraderPnlItem } from '@/utils/types';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/utils/cn';
import { CreatorData } from '@/utils/types';
import { SortingState } from '@tanstack/react-table';

// Define interface to match what's in DashboardColumns
interface AvailableTagWithCount {
  tag: string;
  event_count: number;
  isFavorite?: boolean;
}

// Custom Tabs components to match trader Detail.tsx design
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

export default function ProfileDashboard() {
  const {
    marketQuery,
    traderPnlQuery,
    availableTagsQuery,
    creatorDataQuery,
    userFavoriteMarketIdsQuery
  } = usePolymarketData();

  const [traderSorting] = useState<SortingState>([
    { id: 'overall_gain', desc: true }
  ]);

  // 1. Fetch favorite market IDs first
  const {
    data: favoriteMarketIds = [],
    isLoading: isLoadingFavoriteMarketIds
  } = userFavoriteMarketIdsQuery(true);

  // 2. Fetch details for only those favorite markets
  // Enable only if we have successfully fetched favoriteMarketIds (even if empty array)
  const { data: marketData = [], isLoading: isMarketsLoading } = marketQuery(
    !isLoadingFavoriteMarketIds, // enabled: only run if favorite IDs have been fetched/attempted
    undefined, // searchQuery: none
    favoriteMarketIds // Pass the favorite IDs
  );

  const { data: traderResult = [], isLoading: isTradersLoading } = traderPnlQuery(
    '',
    traderSorting[0],
    undefined, // pnlRange
    undefined, // activePositionsRange
    undefined, // totalWinsRange
    undefined, // totalLossesRange
    undefined, // winRateRange
    undefined, // currentValueRange
    undefined, // totalPositionsRange
    undefined, // tag
    undefined, // selectedTraderTags
    true // includeFavoritesOnly - new parameter
  );
  const traderData = (traderResult as any)?.data || [];

  const { data: availableTags = [], isLoading: isTagsLoading } =
    availableTagsQuery(true);

  const { data: creatorData = [], isLoading: isCreatorsLoading } =
    creatorDataQuery(true);

  // Show full-page loader only while the initial favorites check is loading
  const isInitialLoading = isLoadingFavoriteMarketIds;

  if (isInitialLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
      </div>
    );
  }

  const hasFavorites =
    marketData.length > 0 ||
    (traderData as TraderPnlItem[]).some((t) => t.isFavorite) ||
    (availableTags as AvailableTagWithCount[]).some((t) => t.isFavorite) ||
    (creatorData as CreatorData[]).some((c: CreatorData) => c.isFavorite);

  // Only show empty state if ALL queries have finished and there are no favorites
  const allLoaded = !isMarketsLoading && !isTradersLoading && !isTagsLoading && !isCreatorsLoading;

  if (allLoaded && !hasFavorites) {
    return (
      <section className="w-[50%] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-background rounded-xl border border-border/50 shadow-sm overflow-hidden"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5 animate-gradient-x" />
            <div className="relative p-8 space-y-6">
              <div className="flex flex-col items-center text-center">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  className="mb-6 p-4 bg-primary/10 rounded-full"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-primary w-12 h-12"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </motion.div>
                <h2 className="text-3xl font-bold text-foreground mb-3">
                  Welcome to Your Profile!
                </h2>
                <p className="text-muted-foreground text-lg max-w-lg">
                  Start exploring and save your favorite markets, traders,
                  prices, and tags to see them here.
                </p>
              </div>

              <div className="grid gap-4 max-w-md mx-auto">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="flex items-start gap-4 p-4 bg-background rounded-lg border border-border/20 hover:border-primary/30 transition-all"
                >
                  <div className="p-2 bg-primary/10 rounded-full">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-primary w-5 h-5"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  </div>
                  <p className="text-foreground">
                    Click the{' '}
                    <span className="font-semibold text-primary">
                      heart icon
                    </span>{' '}
                    to add favorites
                  </p>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="flex items-start gap-4 p-4 bg-background rounded-lg border border-border/20 hover:border-primary/30 transition-all"
                >
                  <div className="p-2 bg-primary/10 rounded-full">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-primary w-5 h-5"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  </div>
                  <p className="text-foreground">
                    Save custom views for quick access
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0 }}
        className="rounded-lg py-4"
      >
        <Tabs defaultValue="favorites" className="w-full">
          {/* Main category tabs */}
          <div className="flex justify-start mb-6">
            <TabsList className="relative bg-white border border-gray-200">
              <TabsTrigger value="favorites">
                <div className="flex items-center">
                  Favorites
                  <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                    {marketData.length + // Use marketData.length directly
                      (traderData as TraderPnlItem[]).filter(
                        (t) => t.isFavorite
                      ).length +
                      (availableTags as AvailableTagWithCount[]).filter(
                        (t) => t.isFavorite
                      ).length +
                      (creatorData as CreatorData[]).filter(
                        (c: CreatorData) => c.isFavorite
                      ).length}
                  </span>
                </div>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Favorites content */}
          <TabsContent value="favorites">
            <Tabs defaultValue="markets" className="w-full">
              <div className="flex justify-start mb-4">
                <TabsList className="relative bg-white border border-gray-200">
                  <TabsTrigger value="markets">
                    <div className="flex items-center">
                      Markets
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                        {
                          marketData.length // Use marketData.length directly
                        }
                      </span>
                    </div>
                  </TabsTrigger>
                  <TabsTrigger value="traders">
                    <div className="flex items-center">
                      Traders
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                        {
                          (traderData as TraderPnlItem[]).filter(
                            (t) => t.isFavorite
                          ).length
                        }
                      </span>
                    </div>
                  </TabsTrigger>
                  <TabsTrigger value="creators">
                    <div className="flex items-center">
                      Creators
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                        {
                          (creatorData as CreatorData[]).filter(
                            (c: CreatorData) => c.isFavorite
                          ).length
                        }
                      </span>
                    </div>
                  </TabsTrigger>
                  <TabsTrigger value="tags">
                    <div className="flex items-center">
                      Tags
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                        {
                          (availableTags as AvailableTagWithCount[]).filter(
                            (t) => t.isFavorite
                          ).length
                        }
                      </span>
                    </div>
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="markets">
                {isMarketsLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-[#191919]" />
                  </div>
                ) : (
                  <FavoritesMarkets markets={marketData} />
                )}
              </TabsContent>

              <TabsContent value="traders">
                {isTradersLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-[#191919]" />
                  </div>
                ) : (
                  <FavoriteTraders traders={traderData} />
                )}
              </TabsContent>

              <TabsContent value="creators">
                {isCreatorsLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-[#191919]" />
                  </div>
                ) : (
                  <FavoriteCreators creators={creatorData as CreatorData[]} />
                )}
              </TabsContent>

              <TabsContent value="tags">
                {isTagsLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-[#191919]" />
                  </div>
                ) : (
                  <FavoriteTags />
                )}
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
      </motion.div>
    </section>
  );
}
