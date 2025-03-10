'use client';
import { usePolymarketData } from '@/context/DataContext';
import React from 'react';
import { motion } from 'framer-motion';
import { FavoriteTags } from './FavoriteTags';
import { FavoriteCreators } from './FavoriteCreators';
import { FavoriteTraders } from './FavoriteTraders';
import { FavoritePrices } from './FavoritePrices';
import { FavoritesMarkets } from './FavoriteMarkets';
import { SavedViews } from './SavedViews';
import { Loader2 } from 'lucide-react';
import { CreatorData } from '@/utils/types';
import { TagStats } from '@/utils/types';
import { MarketStats } from '@/utils/types';
import { PriceData } from '@/utils/types';
import { TraderPnlItem } from '@/utils/types';

export default function ProfileDashboard() {
  const {
    savedViewsQuery,
    marketQuery,
    priceQuery,
    traderPnlQuery,
    creatorDataQuery,
    tagDataQuery
  } = usePolymarketData();

  const { data: savedViews = [], isLoading: isSavedViewsLoading } =
    savedViewsQuery;
  const { data: marketData = [], isLoading: isMarketsLoading } = marketQuery;
  const { data: priceData = [], isLoading: isPriceLoading } = priceQuery;
  const { data: traderData = [], isLoading: isTradersLoading } =
    traderPnlQuery('');
  const { data: creatorData = [], isLoading: isCreatorsLoading } =
    creatorDataQuery();
  const { data: tagData = [], isLoading: isTagsLoading } = tagDataQuery;

  const isLoading =
    isSavedViewsLoading ||
    isMarketsLoading ||
    isTradersLoading ||
    isCreatorsLoading ||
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
    (creatorData as CreatorData[]).some((c) => c.isFavorite) ||
    (tagData as TagStats[]).some((t) => t.isFavorite);

  const hasSavedViews = savedViews.length > 0;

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
                  prices, creators, and tags to see them here.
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
        <SavedViews savedViews={savedViews} isLoading={isSavedViewsLoading} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-lg"
      >
        <FavoritesMarkets markets={marketData} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-lg"
      >
        <FavoritePrices prices={priceData} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-lg"
      >
        <FavoriteTraders traders={traderData} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="rounded-lg"
      >
        <FavoriteCreators creators={creatorData as CreatorData[]} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-lg"
      >
        <FavoriteTags tags={tagData as TagStats[]} />
      </motion.div>
    </section>
  );
}
