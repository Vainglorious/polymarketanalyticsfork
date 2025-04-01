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
  Filter,
  Eye,
  ChevronRight,
  X,
  Loader2
} from 'lucide-react';
import { usePolymarketData } from '@/context/DataContext';
import { SavedTraderView } from '@/utils/types';

interface SavedTraderViewsProps {
  savedViews: SavedTraderView[];
  isLoading: boolean;
}

export function SavedTraderViews({
  savedViews,
  isLoading
}: SavedTraderViewsProps) {
  const router = useRouter();
  const { deleteTraderView } = usePolymarketData();
  const [isDeleting, setIsDeleting] = React.useState<number | null>(null);
  const [showConfirmDelete, setShowConfirmDelete] = React.useState<
    number | null
  >(null);

  const handleClick = (view: SavedTraderView) => {
    if (showConfirmDelete === view.id) return;

    const params = new URLSearchParams({
      view: view.id.toString()
    });

    if (view.filters.searchQuery.length > 0) {
      params.set('q', view.filters.searchQuery[0]);
    }
    if (view.filters.sorting.length > 0) {
      params.set('sort', JSON.stringify(view.filters.sorting));
    }
    router.push(`/traders?${params.toString()}`);
  };

  const handleDeleteClick = (e: React.MouseEvent, viewId: number) => {
    e.stopPropagation();
    setShowConfirmDelete(viewId);
  };

  const handleConfirmDelete = async (e: React.MouseEvent, viewId: number) => {
    e.stopPropagation();
    setIsDeleting(viewId);
    try {
      await deleteTraderView(viewId);
      setShowConfirmDelete(null);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleCancelDelete = (e: React.MouseEvent, viewId: number) => {
    e.stopPropagation();
    setShowConfirmDelete(null);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <Loader2 className="h-16 w-16 animate-spin text-blue-600" />
        <p className="text-blue-600 font-medium mt-4">
          Loading your saved trader views...
        </p>
      </div>
    );
  }

  if (savedViews.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No saved trader views found.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-black flex items-center gap-2 mb-5">
        Trader Views
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {savedViews.map((view) => (
          <Card
            key={view.id}
            className="cursor-pointer hover:shadow-md transition-shadow duration-200"
            onClick={() => handleClick(view)}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-gray-500" />
                <h3 className="font-semibold text-sm">{view.name}</h3>
              </div>
              <button
                onClick={(e) => handleDeleteClick(e, view.id)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <Trash2 className="h-4 w-4 text-gray-500" />
              </button>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {view.filters.searchQuery.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    <Search className="h-3 w-3" />
                    {view.filters.searchQuery[0]}
                  </Badge>
                )}
                {view.filters.sorting.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    <Filter className="h-3 w-3" />
                    {view.filters.sorting[0].id}
                  </Badge>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between items-center">
              <div className="text-xs text-gray-500">
                Created{' '}
                {new Date(view.createdAt as string).toLocaleDateString()}
              </div>
              <ChevronRight className="h-4 w-4 text-gray-500" />
            </CardFooter>
            {showConfirmDelete === view.id && (
              <div className="absolute inset-0 bg-white/80 flex items-center justify-center gap-2 p-4">
                <button
                  onClick={(e) => handleConfirmDelete(e, view.id)}
                  disabled={isDeleting === view.id}
                  className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50"
                >
                  {isDeleting === view.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Delete'
                  )}
                </button>
                <button
                  onClick={(e) => handleCancelDelete(e, view.id)}
                  className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
