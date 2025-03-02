import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/Button/Button';
import { ArrowUpDown, StarIcon, Loader2 } from 'lucide-react';
import { tableStyles } from '@/lib/table-styles';
import { usePrivy } from '@privy-io/react-auth';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from '@/components/ui/Toasts/use-toast';
import React from 'react';

interface TagStats {
  tag: string;
  market_count: number;
  total_volume: number;
}

export const DashboardColumns = (
  updateFavorite: (params: { marketId: string; isFavorite: boolean }) => Promise<void>,
  isUpdatingFavorite: boolean
): ColumnDef<any>[] => [
  {
    id: 'favorite',
    header: '',
    cell: ({ row }) => {
      const [showDialog, setShowDialog] = React.useState(false);
      const { authenticated, login } = usePrivy();
      const isFavorite = row.original.isFavorite;
      
      const handleFavoriteClick = async () => {
        if (!authenticated) {
          setShowDialog(true);
          return;
        }
        
        try {
          await updateFavorite({
            marketId: row.original.event_id,
            isFavorite: !isFavorite
          });
        } catch (error) {
          console.error('Error updating favorite:', error);
          toast({
            title: 'Error',
            description: 'Failed to update favorite',
            variant: 'destructive',
            duration: 3000
          });
        }
      };

      return (
        <>
          <button 
            onClick={handleFavoriteClick}
            disabled={isUpdatingFavorite}
            className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-50"
          >
            {isUpdatingFavorite ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : isFavorite ? (
              <StarIcon className="h-5 w-5 text-yellow-400" />
            ) : (
              <StarIcon className="h-5 w-5 text-gray-300" />
            )}
          </button>

          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogContent className="sm:max-w-[425px] rounded-xl border-2 border-card-foreground/8">
              <DialogHeader>
                <DialogTitle>Wanna keep this Watchlist?</DialogTitle>
                <DialogDescription>
                  Just sign up in a few easy steps!
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4">
                <Button 
                  onClick={() => {
                    setShowDialog(false);
                    login();
                  }} 
                  className="w-full border-border text-card rounded-xl bg-primary hover:bg-primary/90"
                >
                  Create an account
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </>
      );
    }
  },
  {
    accessorKey: 'tag',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Tag
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex items-center">
          <a
            href={`/tags/${encodeURIComponent(row.getValue('tag'))}`}
            className={`${tableStyles.cell.link} break-words whitespace-normal max-w-xl text-sm`}
          >
            {row.getValue('tag')}
          </a>
        </div>
      );
    }
  },
  {
    accessorKey: 'market_count',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={`${tableStyles.headerButton} justify-end`}
        >
          <div className="flex items-center">
            Markets
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = row.getValue('market_count') as number;
      const formatted = new Intl.NumberFormat('en-US').format(value);
      return (
        <div className={`${tableStyles.cell.right} tabular-nums`}>
          {formatted}
        </div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = rowA.getValue(columnId) as number;
      const b = rowB.getValue(columnId) as number;
      return a - b;
    }
  },
  {
    accessorKey: 'total_volume',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={`${tableStyles.headerButtonEnd} justify-end`}
        >
          <div className="flex items-center">
            Total Volume
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(row.getValue('total_volume') as number);
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div className={`${tableStyles.cell.right} tabular-nums`}>
          {formatted}
        </div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = rowA.getValue(columnId) as number;
      const b = rowB.getValue(columnId) as number;
      return a - b;
    }
  }
];
