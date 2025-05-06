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
import { Search, Tag, Filter, Eye, Bookmark, ChevronRight } from 'lucide-react';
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
  const [isHovered, setIsHovered] = React.useState(false);

  const handleClick = () => {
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
      router.push(`/polymarket-vs-kalshi?${params.toString()}`);
    }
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
                {i === 0 && (
                  <Bookmark className="h-3 w-3 mr-1 text-purple-400" />
                )}
                {source}
              </Badge>
            ))}
        </div>
      </CardContent>
      <CardFooter className="p-3 pt-0 flex justify-between items-center">
        <div className="text-xs text-gray-500">View details</div>
        <ChevronRight className="h-4 w-4 text-gray-400" />
      </CardFooter>
    </Card>
  );
}
