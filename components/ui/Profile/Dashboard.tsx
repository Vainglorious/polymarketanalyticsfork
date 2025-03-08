'use client';
import { usePolymarketData } from '@/context/DataContext';
import React from 'react';
import { motion } from 'framer-motion';
import { FavoriteTags } from './FavoriteTags';
import { FavoriteCreators } from './FavoriteCreators';
import { FavoriteTraders } from './FavoriteTraders';
import { FavoritePrices } from './FavoritePrices';
import {FavoritesMarkets} from './FavoriteMarkets';
import { SavedViews } from './SavedViews';
import { Loader2 } from 'lucide-react';
import { CreatorData } from '@/utils/types';
import { TagStats } from '@/utils/types';

export default function ProfileDashboard() {
  const {
    savedViewsQuery,
    marketQuery,
    priceQuery,
    traderPnlQuery,
    creatorDataQuery,
    tagDataQuery
  } = usePolymarketData();

  const { data: savedViews = [], isLoading: isSavedViewsLoading } = savedViewsQuery;
  const { data: marketData = [], isLoading: isMarketsLoading } = marketQuery;
  const { data: priceData = [], isLoading: isPriceLoading } = priceQuery;
  const { data: traderData = [], isLoading: isTradersLoading } = traderPnlQuery('');
  const { data: creatorData = [], isLoading: isCreatorsLoading } = creatorDataQuery();
  const { data: tagData = [], isLoading: isTagsLoading } = tagDataQuery;

  const isLoading = isSavedViewsLoading || isMarketsLoading || isTradersLoading || 
                    isCreatorsLoading || isTagsLoading || isPriceLoading;

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-blue-600" />
        <p className="text-blue-600 font-medium mt-4">Loading your profile data...</p>
      </div>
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

