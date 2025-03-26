'use client';
import { Loader2 } from 'lucide-react';
import React from 'react';
import { motion } from 'framer-motion';
import { SavedViewCard } from './SavedViewCard';

interface SavedView {
  id: number;
  name: string;
  filters: {
    searchQuery?: string;
    searchTags?: string[];
    selectedStatuses: string[];
    selectedCategories?: string[];
    selectedSources?: string[];
    sorting: { id: string; desc: boolean }[];
    pageSize?: number;
  };
}

interface SavedViewsProps {
  savedViews: SavedView[];
  combinedViews: SavedView[];
  isLoading: boolean;
  isLoadingCombined: boolean;
}

export function SavedViews({
  savedViews,
  combinedViews,
  isLoading,
  isLoadingCombined
}: SavedViewsProps) {
  if (isLoading || isLoadingCombined) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <Loader2 className="h-16 w-16 animate-spin text-blue-600" />
        <p className="text-blue-600 font-medium mt-4">
          Loading your saved views...
        </p>
      </div>
    );
  }

  const hasMarketViews = savedViews.length > 0;
  const hasCombinedViews = combinedViews.length > 0;

  return (
    <div>
      {hasMarketViews && (
        <div className="my-8">
          <h2 className="text-2xl font-semibold text-black flex items-center gap-2 mb-5">
            Polymarket Views
          </h2>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-fr"
          >
            {savedViews.map((view, index) => (
              <motion.div
                key={view.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="h-full"
              >
                <SavedViewCard view={view} index={index} type="market" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}

      {hasCombinedViews && (
        <div>
          <h2 className="text-2xl font-semibold text-black flex items-center gap-2 mb-5">
            Polymarket + Kalshi Views
          </h2>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-fr"
          >
            {combinedViews.map((view, index) => (
              <motion.div
                key={view.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="h-full"
              >
                <SavedViewCard view={view} index={index} type="combined" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}

      {!hasMarketViews && !hasCombinedViews && (
        <div className="text-center py-8">
          <p className="text-gray-500">No saved views found.</p>
        </div>
      )}
    </div>
  );
}
