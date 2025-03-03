'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { useMarketData } from '@/context/MarketDataContext';
import { useRouter } from 'next/navigation';

export interface SavedMarketView {
  id: number;
  name: string;
  filters: {
    searchQuery: string;
    selectedStatuses: string[];
    selectedCategories: string[];
    sorting: { id: string; desc: boolean }[];
  };
}

export const SavedMarketViews: ColumnDef<SavedMarketView>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent"
        >
          View Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const router = useRouter();
      const view = row.original;
      
      return (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            const params = new URLSearchParams({
              view: view.id.toString(),
              q: view.filters.searchQuery || '',
              statusFilter: view.filters.selectedStatuses.join(','),
              categories: view.filters.selectedCategories.join(','),
              sort: JSON.stringify(view.filters.sorting)
            });
            
            router.push(`/markets?${params.toString()}`);
          }}
          className="text-sm text-gray-700 hover:text-[#1652f0] cursor-pointer text-left w-full"
        >
          {view.name}
        </button>
      );
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const { deleteMarketView } = useMarketData();
      const view = row.original;
      
      return (
        <Button
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            deleteMarketView(view.id);
          }}
          className="text-red-500 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      );
    }
  }
]; 