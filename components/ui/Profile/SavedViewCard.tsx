'use client';
import { useRouter } from 'next/navigation';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter
} from '@/components/ui/card';
import {
  Trash2,
  Search,
  Tag,
  Filter,
  Eye,
  Bookmark,
  ChevronRight,
  X,
  Loader2
} from 'lucide-react';
import { usePolymarketData } from '@/context/DataContext';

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

interface SavedViewCardProps {
  view: SavedView;
  index: number;
  type: 'market' | 'combined';
}

export function SavedViewCard({ view, index, type }: SavedViewCardProps) {
  const router = useRouter();
  const { deleteMarketView, deleteCombinedMarketView } = usePolymarketData();
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = React.useState(false);

  const handleClick = () => {
    if (showConfirmDelete) return;

    const params = new URLSearchParams({
      view: view.id.toString()
    });

    if (type === 'market') {
      if (view.filters.searchQuery) params.set('q', view.filters.searchQuery);
      if (view.filters.selectedStatuses.length > 0) {
        params.set('statusFilter', view.filters.selectedStatuses.join(','));
      }
      if (view.filters.selectedCategories?.length) {
        params.set('categories', view.filters.selectedCategories.join(','));
      }
      if (view.filters.sorting.length > 0) {
        params.set('sort', JSON.stringify(view.filters.sorting));
      }
      router.push(`/markets?${params.toString()}`);
    } else {
      if (view.filters.searchTags?.length) {
        params.set('q', view.filters.searchTags.join(','));
      }
      if (view.filters.selectedStatuses.length > 0) {
        params.set('statusFilter', view.filters.selectedStatuses.join(','));
      }
      if (view.filters.selectedSources?.length) {
        params.set('sources', view.filters.selectedSources.join(','));
      }
      if (view.filters.sorting.length > 0) {
        params.set('sort', JSON.stringify(view.filters.sorting));
      }
      router.push(`/polymarket+kalshi-markets?${params.toString()}`);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfirmDelete(true);
  };

  const handleConfirmDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeleting(true);
    try {
      if (type === 'market') {
        await deleteMarketView(view.id);
      } else {
        await deleteCombinedMarketView(view.id);
      }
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

  const nameInitials = view.name
    .split(' ')
    .map((word) => word[0])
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
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm">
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
            <Badge
              variant="outline"
              className="bg-gray-50 px-2 py-0.5 text-xs text-gray-700 border-gray-200 flex items-center"
            >
              <Eye className="h-3 w-3 mr-1 text-gray-400 flex-shrink-0" />
              <span>{view.filters.pageSize} rows</span>
            </Badge>
          )}

          {/* Search Badge */}
          {type === 'market' && view.filters.searchQuery && (
            <Badge
              variant="outline"
              className="bg-gray-50 px-2 py-0.5 text-xs text-gray-700 border-gray-200 flex items-center"
            >
              <Search className="h-3 w-3 mr-1 text-gray-400 flex-shrink-0" />
              <span className="truncate max-w-32">
                {view.filters.searchQuery}
              </span>
            </Badge>
          )}

          {/* Search Tags Badge */}
          {type === 'combined' &&
            view.filters.searchTags &&
            view.filters.searchTags.length > 0 && (
              <Badge
                variant="outline"
                className="bg-gray-50 px-2 py-0.5 text-xs text-gray-700 border-gray-200 flex items-center"
              >
                <Search className="h-3 w-3 mr-1 text-gray-400 flex-shrink-0" />
                <span className="truncate max-w-32">
                  {view.filters.searchTags.join(', ')}
                </span>
              </Badge>
            )}

          {/* Status Filters */}
          {view.filters.selectedStatuses.length > 0 &&
            view.filters.selectedStatuses.map((status, i) => (
              <Badge
                key={`status-${i}`}
                variant="outline"
                className="px-2 py-0.5 text-xs bg-blue-50 text-blue-700 border-blue-100 flex items-center"
              >
                {i === 0 && <Filter className="h-3 w-3 mr-1 text-blue-400" />}
                {status}
              </Badge>
            ))}

          {/* Categories */}
          {type === 'market' &&
            view.filters.selectedCategories &&
            view.filters.selectedCategories.length > 0 &&
            view.filters.selectedCategories.map((category, i) => (
              <Badge
                key={`category-${i}`}
                variant="outline"
                className="px-2 py-0.5 text-xs bg-indigo-50 text-indigo-700 border-indigo-100 flex items-center"
              >
                {i === 0 && <Tag className="h-3 w-3 mr-1 text-indigo-400" />}
                {category}
              </Badge>
            ))}

          {/* Sources */}
          {type === 'combined' &&
            view.filters.selectedSources &&
            view.filters.selectedSources.length > 0 &&
            view.filters.selectedSources.map((source, i) => (
              <Badge
                key={`source-${i}`}
                variant="outline"
                className="px-2 py-0.5 text-xs bg-purple-50 text-purple-700 border-purple-100 flex items-center"
              >
                {i === 0 && <Tag className="h-3 w-3 mr-1 text-purple-400" />}
                {source}
              </Badge>
            ))}
        </div>
      </CardContent>

      <CardFooter className="px-3 py-2 border-t border-gray-100 bg-gray-50 flex justify-between items-center mt-auto">
        <div className="text-xs text-gray-500 flex items-center">
          <Bookmark className="h-3 w-3 mr-1" />
          <span>Saved View</span>
        </div>
        <div
          className={`flex items-center text-sm font-medium text-blue-600 transition-all duration-300 ${isHovered ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'}`}
        >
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
