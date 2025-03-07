'use client';
import FavoritesMarkets from './FavoriteMarkets';
import FavoritePrices from './FavoritePrices';
import { FavoriteTraders } from './FavoriteTraders';
import { FavoriteCreators } from './FavoriteCreators';
import { Loader2, Trash2, Search, Tag, Filter, Clock, Star, Eye, Bookmark, ChevronRight, X } from 'lucide-react';
import { useMarketData } from '@/context/MarketDataContext';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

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

interface SavedViewCardProps {
  view: SavedView;
  index: number;
}

export default function ProfileDashboard() {
  const { savedViews, isLoading } = useMarketData();
  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-blue-600" />
        <p className="text-blue-600 font-medium mt-4">Loading your profile data...</p>
      </div>
    );
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 ">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-2xl font-semibold text-primary flex items-center gap-2">
          Saved Market Views
        </h2>
      </div>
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

      <div className="flex items-center justify-between mb-2 mt-5">
        <h2 className="text-2xl font-semibold text-primary flex items-center gap-2">
          Favorite Markets
        </h2>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-4 rounded-lg"
      >
        <FavoritesMarkets />
      </motion.div>

      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-semibold text-primary flex items-center gap-2">
          Favorite Prices
        </h2>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-lg"
      >
        <FavoritePrices />
      </motion.div>

      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-semibold text-primary flex items-center gap-2">
          Favorite Traders
        </h2>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-lg"
      >
        <FavoriteTraders />
      </motion.div>

      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-semibold text-primary flex items-center gap-2">
          Favorite Creators
        </h2>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="rounded-lg"
      >
        <FavoriteCreators />
      </motion.div>
    </section>
  );
}

function SavedViewCard({ view, index }: SavedViewCardProps) {
  const router = useRouter();
  const { deleteMarketView } = useMarketData();
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = React.useState(false);

  const handleClick = () => {
    if (showConfirmDelete) return;

    const params = new URLSearchParams({
      view: view.id.toString(),
      q: view.filters.searchQuery || '',
      statusFilter: view.filters.selectedStatuses.join(','),
      categories: view.filters.selectedCategories.join(','),
      sort: JSON.stringify(view.filters.sorting)
    });
    router.push(`/markets?${params.toString()}`);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfirmDelete(true);
  };

  const handleConfirmDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeleting(true);
    try {
      await deleteMarketView(view.id);
      setShowConfirmDelete(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfirmDelete(false);
  };

  const animDelay = (index % 9) * 0.05;

  const nameInitials = view.name.split(' ')
    .map(word => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <Card
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group border border-gray-100 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden relative flex flex-col h-32"
      style={{
        animationDelay: `${animDelay}s`,
        animation: 'fadeInUp 0.6s ease-out backwards'
      }}
    >
      <CardHeader className="p-3 pb-2 flex justify-between items-start">
        <div className="flex space-x-3">
          <div
            className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm"
          >
            {nameInitials}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-0 line-clamp-1 relative group">
              {view.name}
            </h3>
          </div>
        </div>
      </CardHeader>

      {!showConfirmDelete ? (
        <button
          onClick={handleDeleteClick}
          className="absolute top-2 right-2 text-gray-300 hover:text-red-500 p-1 rounded-full hover:bg-gray-50 transition-colors z-10 opacity-0 group-hover:opacity-100"
          aria-label="Delete view"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ) : (
        <div className="absolute top-2 right-2 flex space-x-1">
          <button
            onClick={handleCancelDelete}
            disabled={isDeleting}
            className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-50 transition-colors z-10"
          >
            <X className="h-4 w-4" />
          </button>
          <button
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors z-10"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </button>
        </div>
      )}

      <CardContent className="p-3 pt-0 flex-grow">
        <div className="flex flex-wrap gap-1 items-center">
          {/* Page Size Badge */}
          {view.filters.pageSize && (
            <Badge variant="outline" className="bg-gray-50 px-2 py-0.5 text-xs text-gray-700 border-gray-200 flex items-center">
              <Eye className="h-3 w-3 mr-1 text-gray-400 flex-shrink-0" />
              <span>{view.filters.pageSize} rows</span>
            </Badge>
          )}
          
          {/* Search Badge */}
          {view.filters.searchQuery && (
            <Badge variant="outline" className="bg-gray-50 px-2 py-0.5 text-xs text-gray-700 border-gray-200 flex items-center">
              <Search className="h-3 w-3 mr-1 text-gray-400 flex-shrink-0" />
              <span className="truncate max-w-32">{view.filters.searchQuery}</span>
            </Badge>
          )}
          
          {/* Status Filters */}
          {view.filters.selectedStatuses.length > 0 && view.filters.selectedStatuses.map((status, i) => (
            <Badge key={`status-${i}`} variant="outline" className="px-2 py-0.5 text-xs bg-blue-50 text-blue-700 border-blue-100 flex items-center">
              {i === 0 && <Filter className="h-3 w-3 mr-1 text-blue-400" />}
              {status}
            </Badge>
          ))}
          
          {/* Categories */}
          {view.filters.selectedCategories.length > 0 && view.filters.selectedCategories.map((category, i) => (
            <Badge key={`category-${i}`} variant="outline" className="px-2 py-0.5 text-xs bg-indigo-50 text-indigo-700 border-indigo-100 flex items-center">
              {i === 0 && <Tag className="h-3 w-3 mr-1 text-indigo-400" />}
              {category}
            </Badge>
          ))}
        </div>
      </CardContent>

      <CardFooter className="px-3 py-2 border-t border-gray-100 bg-gray-50 flex justify-between items-center mt-auto">
        <div className="text-xs text-gray-500 flex items-center">
          <Bookmark className="h-3 w-3 mr-1" />
          <span>Saved View</span>
        </div>
        <div className={`flex items-center text-sm font-medium text-blue-600 transition-all duration-300 ${isHovered ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'}`}>
          <span>Open View</span>
          <ChevronRight className="h-4 w-4 ml-1" />
        </div>
      </CardFooter>

      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </Card>
  );
}