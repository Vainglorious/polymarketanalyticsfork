'use client';
import { usePolymarketData } from '@/context/DataContext';
import React from 'react';
import { motion } from 'framer-motion';
import { FavoriteTags } from './FavoriteTags';
import { FavoriteTraders } from './FavoriteTraders';
import { FavoritePrices } from './FavoritePrices';
import { FavoritesMarkets } from './FavoriteMarkets';
import { SavedViews } from './SavedViews';
import { SavedTraderViews } from './SavedTraderViews';
import { Loader2 } from 'lucide-react';
import { TagStats } from '@/utils/types';
import { MarketStats } from '@/utils/types';
import { PriceData } from '@/utils/types';
import { TraderPnlItem } from '@/utils/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/utils/cn';

export default function ProfileDashboard() {
  const {
    savedViewsQuery,
    savedCombinedViewsQuery,
    savedTraderViewsQuery,
    marketQuery,
    priceQuery,
    traderPnlQuery,
    tagDataQuery
  } = usePolymarketData();

  const { data: savedViews = [], isLoading: isSavedViewsLoading } =
    savedViewsQuery(true);
  const {
    data: savedCombinedViews = [],
    isLoading: isSavedCombinedViewsLoading
  } = savedCombinedViewsQuery(true);
  const { data: savedTraderViews = [], isLoading: isSavedTraderViewsLoading } =
    savedTraderViewsQuery(true);
  const { data: marketData = [], isLoading: isMarketsLoading } =
    marketQuery(true);
  const { data: priceData = [], isLoading: isPriceLoading } = priceQuery(true);
  const { data: traderData = [], isLoading: isTradersLoading } =
    traderPnlQuery('');

  const tagQueryResult = tagDataQuery(true);
  const tagData = tagQueryResult.data || [];
  const isTagsLoading = tagQueryResult.isLoading;

  const isLoading =
    isSavedViewsLoading ||
    isSavedCombinedViewsLoading ||
    isSavedTraderViewsLoading ||
    isMarketsLoading ||
    isTradersLoading ||
    isTagsLoading ||
    isPriceLoading;

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-blue-600" />
        <p className="text-blue-600 font-medium mt-4">
          Loading your profile data...
        </p>
      </div>
    );
  }

  const hasFavorites =
    (marketData as MarketStats[]).some((m) => m.isFavorite) ||
    (priceData as PriceData[]).some((p) => p.isFavorite) ||
    (traderData as TraderPnlItem[]).some((t) => t.isFavorite) ||
    (tagData as TagStats[]).some((t) => t.isFavorite);

  const hasSavedViews =
    savedViews.length > 0 ||
    savedCombinedViews.length > 0 ||
    savedTraderViews.length > 0;

  if (!hasFavorites && !hasSavedViews) {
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
        <Tabs defaultValue="saved-views" className="w-full">
          <TabsList className="mb-20 md:mb-6 bg-transparent flex gap-2 justify-start w-full flex-wrap">
            <TabsTrigger
              value="saved-views"
              className={cn(
                'relative px-4 py-3 rounded-lg',
                'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
                'data-[state=active]:bg-[#1652f0] data-[state=active]:text-white'
              )}
            >
              <div className="flex items-center">
                Market Views
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {savedViews.length + savedCombinedViews.length}
                </span>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="trader-views"
              className={cn(
                'relative px-4 py-3 rounded-lg',
                'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
                'data-[state=active]:bg-[#1652f0] data-[state=active]:text-white'
              )}
            >
              <div className="flex items-center">
                Trader Views
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {savedTraderViews.length}
                </span>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="markets"
              className={cn(
                'relative px-4 py-3 rounded-lg',
                'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
                'data-[state=active]:bg-[#1652f0] data-[state=active]:text-white'
              )}
            >
              <div className="flex items-center">
                Favorite Markets
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {
                    (marketData as MarketStats[]).filter((m) => m.isFavorite)
                      .length
                  }
                </span>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="prices"
              className={cn(
                'relative px-4 py-3 rounded-lg',
                'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
                'data-[state=active]:bg-[#1652f0] data-[state=active]:text-white'
              )}
            >
              <div className="flex items-center">
                Favorite Prices
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {
                    (priceData as PriceData[]).filter((p) => p.isFavorite)
                      .length
                  }
                </span>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="traders"
              className={cn(
                'relative px-4 py-3 rounded-lg',
                'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
                'data-[state=active]:bg-[#1652f0] data-[state=active]:text-white'
              )}
            >
              <div className="flex items-center">
                Favorite Traders
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {
                    (traderData as TraderPnlItem[]).filter((t) => t.isFavorite)
                      .length
                  }
                </span>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="tags"
              className={cn(
                'relative px-4 py-3 rounded-lg',
                'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
                'data-[state=active]:bg-[#1652f0] data-[state=active]:text-white'
              )}
            >
              <div className="flex items-center">
                Favorite Tags
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {(tagData as TagStats[]).filter((t) => t.isFavorite).length}
                </span>
              </div>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="saved-views">
            <SavedViews
              savedViews={savedViews}
              combinedViews={savedCombinedViews}
              isLoading={isSavedViewsLoading}
              isLoadingCombined={isSavedCombinedViewsLoading}
            />
          </TabsContent>

          <TabsContent value="trader-views">
            <SavedTraderViews
              savedViews={savedTraderViews}
              isLoading={isSavedTraderViewsLoading}
            />
          </TabsContent>

          <TabsContent value="markets">
            <FavoritesMarkets markets={marketData} />
          </TabsContent>

          <TabsContent value="prices">
            <FavoritePrices prices={priceData} />
          </TabsContent>

          <TabsContent value="traders">
            <FavoriteTraders traders={traderData} />
          </TabsContent>

          <TabsContent value="tags">
            <FavoriteTags tags={tagData as TagStats[]} />
          </TabsContent>
        </Tabs>
      </motion.div>
    </section>
  );
}
