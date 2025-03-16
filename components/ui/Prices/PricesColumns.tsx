import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/Button/Button';
import { ArrowUpDown, StarIcon, Loader2 } from 'lucide-react';
import React from 'react';
import { usePrivy } from '@privy-io/react-auth';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { toast } from '@/components/ui/Toasts/use-toast';
import { usePolymarketData } from '@/context/DataContext';
import { PriceData } from '@/utils/types';
import { tableStyles } from '@/lib/table-styles';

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
      const { updateFavorite, isUpdatingFavorite } = usePolymarketData();

      const isFavorite = row.original.isFavorite;

      const handleFavoriteClick = async () => {
        if (!authenticated) {
          setShowDialog(true);
          return;
        }

        try {
          await updateFavorite({
            priceId: row.original.token_id,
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
              <StarIcon className="h-5 w-5 text-yellow-400 fill-yellow-400" />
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
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Market
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex items-center min-w-[200px]">
          {row.original.event_icon && (
            <img
              src={row.original.event_icon}
              alt={row.original.market}
              className="w-4 h-4 mr-2 rounded-full flex-shrink-0"
            />
          )}
          <a
            href={`/markets/${row.original.event_id}`}
            className={tableStyles.cell.link}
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
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Position
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        {row.original.icon && (
          <img
            src={row.original.icon}
            alt={row.original.sub_market}
            className="h-4 w-4 rounded-full"
          />
        )}
        <span className="text-xs text-gray-700">{row.original.sub_market}</span>
      </div>
    )
  },
  {
    accessorKey: 'status',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const status = row.original.status;
      // Handle different status formats
      const isActive =
        typeof status === 'boolean'
          ? status
          : typeof status === 'string'
            ? status === 'true' || status === 'Active'
            : false;

      return (
        <div className="flex items-center">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              isActive
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {isActive ? 'Active' : 'Closed'}
          </span>
        </div>
      );
    }
  },
  {
    accessorKey: 'outcome',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Outcome
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="text-xs text-gray-700">{row.original.outcome}</div>
    )
  },
  {
    accessorKey: 'latest_price',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Price
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const price = row.original.latest_price;
      return (
        <div className="text-xs text-gray-700">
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
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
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
        <div className={`text-xs ${color} tabular-nums`}>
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
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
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
        <div className={`text-xs ${color} tabular-nums`}>
          {change > 0 ? '+' : ''}
          {formatPercentage(change)}%
        </div>
      );
    }
  }
];
