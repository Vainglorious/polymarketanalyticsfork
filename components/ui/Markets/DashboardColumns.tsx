import { ColumnDef } from '@tanstack/react-table';
import { MarketStats } from '@/utils/types';
import { Button } from '@/components/ui/Button/Button';
import { ArrowUpDown, StarIcon, Loader2 } from 'lucide-react';
import React from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { usePolymarketData } from '@/context/DataContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { tableStyles } from '@/lib/table-styles';

export const DashboardColumns = (): ColumnDef<MarketStats>[] => [
  {
    id: 'favorite',
    header: '',
    cell: ({ row }) => {
      const [showDialog, setShowDialog] = React.useState(false);
      const { authenticated, login } = usePrivy();
      const { updateFavorite, isUpdatingFavorite } = usePolymarketData();

      const isFavorite = row.original.isFavorite ?? false;

      const handleFavoriteClick = async () => {
        if (!authenticated) {
          setShowDialog(true);
          return;
        }

        await updateFavorite({
          marketId: row.original.event_id,
          isFavorite: !isFavorite
        });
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
    accessorKey: 'title',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Title
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const market = row.original;
      return (
        <div className="flex items-center min-w-[200px]">
          {market.icon && (
            <img
              src={market.icon}
              alt={market.title}
              className="w-8 h-8 mr-2 rounded-full flex-shrink-0"
            />
          )}
          <a
            href={`/markets/${market.event_id}`}
            className={tableStyles.cell.link}
          >
            {market.title}
          </a>
        </div>
      );
    }
  },
  {
    accessorKey: 'startdate',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Start Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const startdate = row.getValue('startdate') as string;
      return (
        <div className="text-xs text-gray-700 min-w-[125px]">
          {startdate
            ? (() => {
                const utcDate = new Date(startdate);
                const localDate = new Date(
                  utcDate.getTime() - utcDate.getTimezoneOffset() * 60000
                );
                return localDate.toLocaleString('en-US', {
                  hour12: false,
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit'
                });
              })()
            : ''}
        </div>
      );
    }
  },
  {
    accessorKey: 'enddate',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          End Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const enddate = row.getValue('enddate') as string | null;
      return (
        <div className="text-xs text-gray-700 min-w-[120px]">
          {enddate
            ? (() => {
                const utcDate = new Date(enddate);
                const localDate = new Date(
                  utcDate.getTime() - utcDate.getTimezoneOffset() * 60000
                );
                return localDate.toLocaleString('en-US', {
                  hour12: false,
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit'
                });
              })()
            : ''}
        </div>
      );
    }
  },
  {
    accessorKey: 'closed',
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
    cell: ({ row }) => (
      <span
        className={`px-2 py-1 rounded-full text-xs ${
          !row.original.closed
            ? 'bg-green-50 text-green-700'
            : 'bg-red-50 text-red-700'
        }`}
      >
        {row.original.closed ? 'Closed' : 'Active'}
      </span>
    )
  },
  {
    accessorKey: 'volume',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Volume
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(row.original.volume);
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div className="text-xs text-gray-700 tabular-nums">{formatted}</div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = rowA.getValue(columnId) as number;
      const b = rowB.getValue(columnId) as number;
      return a - b;
    }
  },
  {
    accessorKey: 'tags',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent min-w-[200px]"
        >
          Tags
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const tags = row.getValue('tags') as string[];
      const [showAllTags, setShowAllTags] = React.useState(false);

      if (!tags || tags.length === 0)
        return <div className="text-sm text-gray-500"></div>;

      // Sort tags alphabetically
      const sortedTags = [...tags].sort((a, b) => a.localeCompare(b));
      const displayTags = showAllTags ? sortedTags : sortedTags.slice(0, 1);
      const remainingCount = tags.length - 1;

      return (
        <div className="flex flex-wrap gap-1 items-center">
          {displayTags.map((tag, index) => (
            <a
              key={index}
              href={`/tags/${encodeURIComponent(tag)}`}
              className="px-2 py-0.5 text-xs rounded-full bg-[#1652f0]/10 text-[#1652f0] hover:bg-[#1652f0]/20 transition-colors"
            >
              {tag}
            </a>
          ))}
          {remainingCount > 0 && (
            <button
              onClick={() => setShowAllTags(!showAllTags)}
              className="px-2 py-0.5 text-xs rounded-full bg-[#1652f0]/5 text-[#1652f0]/90 hover:bg-[#1652f0]/10 transition-colors"
            >
              {showAllTags ? '-' : `+${remainingCount}`}
            </button>
          )}
        </div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = (rowA.getValue(columnId) as string[]) || [];
      const b = (rowB.getValue(columnId) as string[]) || [];
      return a.join(',').localeCompare(b.join(','));
    }
  },
  {
    accessorKey: 'creator_name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Creator
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const creator = row.getValue('creator_name') as string;
      return (
        <div className="text-xs text-gray-700">
          <a
            href={`/creators/${encodeURIComponent(creator)}`}
            className="text-[#1652f0] hover:underline"
          >
            {creator}
          </a>
        </div>
      );
    }
  }
];
