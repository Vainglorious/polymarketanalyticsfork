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
  DialogTitle
} from '@/components/ui/dialog';
import React from 'react';
import { usePolymarketData } from '@/context/DataContext';

// Define the structure for the new data from /api/traders-available-tags
// Includes optional isFavorite added client-side in Dashboard.tsx
interface AvailableTagWithCount {
  tag: string;
  event_count: number;
  isFavorite?: boolean; // Assuming isFavorite might be added client-side
}

export const DashboardColumns = (): ColumnDef<AvailableTagWithCount, any>[] => [
  {
    id: 'favorite',
    header: '',
    cell: ({ row }) => {
      const [showDialog, setShowDialog] = React.useState(false);
      const { authenticated, login } = usePrivy();
      const { updateFavorite, isUpdatingFavorite } = usePolymarketData();

      // Use the new type
      const isFavorite = row.original.isFavorite ?? false;

      const handleFavoriteClick = async () => {
        if (!authenticated) {
          setShowDialog(true);
          return;
        }

        await updateFavorite({
          // Use the new type
          tagName: row.original.tag,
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
            className={`${tableStyles.cell.link} break-words whitespace-normal max-w-xl text-xs`}
          >
            {row.getValue('tag')}
          </a>
        </div>
      );
    }
  },
  // START NEW EVENT COUNT COLUMN
  {
    accessorKey: 'event_count',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={`${tableStyles.headerButton} justify-end`}
        >
          <div className="flex items-center">
            Event Count
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = row.getValue('event_count') as number;
      const formatted = new Intl.NumberFormat('en-US').format(value);
      return (
        <div className="text-gray-700 text-right tabular-nums">{formatted}</div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = rowA.getValue(columnId) as number;
      const b = rowB.getValue(columnId) as number;
      return a - b;
    }
  }
  // END NEW EVENT COUNT COLUMN
];
