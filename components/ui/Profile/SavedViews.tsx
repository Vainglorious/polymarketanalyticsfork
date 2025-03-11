'use client';
import { Loader2 } from 'lucide-react';
import React from 'react';
import { motion } from 'framer-motion';
import { SavedViewCard } from './SavedViewCard';

interface SavedView {
  id: number;
  name: string;
  filters: {
    searchQuery: string;
    selectedStatuses: string[];
    selectedCategories: string[];
    sorting: { id: string; desc: boolean }[];
    pageSize?: number;
  };
}

interface SavedViewsProps {
  savedViews: SavedView[];
  isLoading: boolean;
}

export function SavedViews({ savedViews, isLoading }: SavedViewsProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <Loader2 className="h-16 w-16 animate-spin text-blue-600" />
        <p className="text-blue-600 font-medium mt-4">
          Loading your saved views...
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-black flex items-center gap-2 mb-5">
        Saved Market Views
      </h2>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-fr"
      >
        {savedViews.length === 0 ? (
          <div className="col-span-full text-center py-8">
            <p className="text-gray-500">No saved market views found.</p>
          </div>
        ) : (
          savedViews.map((view, index) => (
            <motion.div
              key={view.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="h-full"
            >
              <SavedViewCard view={view} index={index} />
            </motion.div>
          ))
        )}
      </motion.div>
    </div>
  );
}
