import { ColumnDef } from '@tanstack/react-table';
import { formatNumber } from '@/lib/utils';
import { Button } from '@/components/ui/Button/Button';
import { ArrowUpDown, StarIcon, Loader2 } from 'lucide-react';
import { tableStyles } from '@/lib/table-styles';
import React from 'react';
import { usePrivy } from '@privy-io/react-auth';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from '@/components/ui/Toasts/use-toast';
import { useMarketData } from '@/context/MarketDataContext';

interface PriceData {
  event_id: string;
  slug: string;
  market: string;
  sub_market: string;
  outcome: string;
  latest_price: number;
  pct_change_1h: number;
  pct_change_24h: number;
  tags: string[];
  icon: string;
  isFavorite: boolean;
}

const formatPrice = (value: number): string => {
  return value.toFixed(3);
};

const formatPercentage = (value: number): string => {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
};

export const PricesColumns = (): ColumnDef<PriceData>[] => [
  {
    id: 'favorite',
    header: '',
    cell: ({ row }) => {
      const [showDialog, setShowDialog] = React.useState(false);
      const { authenticated, login } = usePrivy();
      const { updateFavorite, isUpdatingFavorite } = useMarketData();
      
      const isFavorite = row.original.isFavorite;
      
      const handleFavoriteClick = async () => {
        if (!authenticated) {
          setShowDialog(true);
          return;
        }
        
        try {
          await updateFavorite({
            priceId: row.original.event_id,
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
    accessorKey: 'market',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Market
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-3">
          {row.original.icon && (
            <img
              src={row.original.icon}
              alt={row.original.market}
              className="w-8 h-8 mr-2 rounded-full flex-shrink-0"
            />
          )}
          <a
            href={`/markets/${row.original.event_id}`}
            className="text-sm font-medium text-gray-900 hover:text-gray-700 break-words whitespace-normal max-w-xl"
          >
            {row.original.market}
          </a>
        </div>
      );
    }
  },
  {
    accessorKey: 'sub_market',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Position
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="text-sm text-gray-700">{row.original.sub_market}</div>
    )
  },
  {
    accessorKey: 'outcome',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Outcome
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="text-sm text-gray-700">{row.original.outcome}</div>
    )
  },
  {
    accessorKey: 'latest_price',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Price
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const price = row.original.latest_price;
      return (
        <div className="text-sm text-gray-700">
          {price < 1
            ? (price * 100).toFixed(1) + '¢'
            : '$' + formatPrice(price)}
        </div>
      );
    }
  },
  {
    accessorKey: 'pct_change_1h',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          1h Change
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const change = row.original.pct_change_1h;
      const color =
        change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : '';
      return (
        <div className={`text-sm ${color} tabular-nums`}>
          {change > 0 ? '+' : ''}
          {formatPercentage(change)}%
        </div>
      );
    }
  },
  {
    accessorKey: 'pct_change_24h',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          24h Change
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const change = row.original.pct_change_24h;
      const color =
        change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : '';
      return (
        <div className={`text-sm ${color} tabular-nums`}>
          {change > 0 ? '+' : ''}
          {formatPercentage(change)}%
        </div>
      );
    }
  }
];