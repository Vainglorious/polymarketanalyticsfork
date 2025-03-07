'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import Link from 'next/link';
import { tableStyles } from '@/lib/table-styles';
import { formatNumber } from '@/lib/utils';
import React from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { useMarketData } from '@/context/MarketDataContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Loader2, StarIcon } from 'lucide-react';

interface CreatorStats {
  creator_name: string;
  market_count: number;
  total_volume: number;
}

export const CreatorColumns: ColumnDef<CreatorStats>[] = [
  
  {
    id: 'favorite',
    header: '',
    cell: ({ row }) => {
      const [showDialog, setShowDialog] = React.useState(false);
      const { authenticated, login } = usePrivy();
      const { updateFavorite, isUpdatingFavorite } = useMarketData();
      
      const isFavorite = row.original.isFavorite ?? false;
      
      const handleFavoriteClick = async () => {
        if (!authenticated) {
          setShowDialog(true);
          return;
        }

        await updateFavorite({
          creatorId: row.original.creator_name,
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
    accessorKey: 'creator_name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Creator
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="flex items-center">
        <Link
          href={`/creators/${encodeURIComponent(row.getValue('creator_name'))}`}
          className={`${tableStyles.cell.link} break-words whitespace-normal max-w-xl text-sm`}
        >
          {row.getValue('creator_name')}
        </Link>
      </div>
    )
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
    }
  },
  {
    accessorKey: 'total_volume',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={`${tableStyles.headerButton} justify-end`}
        >
          <div className="flex items-center">
            Total Volume
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = row.getValue('total_volume') as number;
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
    }
  }
];
