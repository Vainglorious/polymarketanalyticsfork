'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, StarIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { TraderPnlItem } from '@/utils/types';
import React from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { usePolymarketData } from '@/context/DataContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export const DashboardColumns: ColumnDef<TraderPnlItem>[] = [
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
          traderId: row.original.trader,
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
    id: 'rank',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Rank
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const rank = row.original.rank;
      const formatted = new Intl.NumberFormat('en-US').format(rank);
      return (
        <div className="text-sm text-gray-700 tabular-nums">
          {formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'trader_name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Trader
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const traderId = row.original.trader;
      const traderName = row.original.trader_name;
      const displayName =
        traderName.startsWith('0x') && traderName.length >= 16
          ? `${traderName.slice(0, 6)}...${traderName.slice(-4)}`
          : traderName;
      return (
        <a 
          href={`/traders/${traderId}`} 
          className="text-sm text-[#1652f0] hover:text-[#1652f0]/80 underline"
        >
          {displayName}
        </a>
      );
    }
  },
  {
    accessorKey: 'total_positions',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Total Positions
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = row.getValue('total_positions') as number;
      const formatted = new Intl.NumberFormat('en-US').format(value);
      return (
        <div className="text-sm text-gray-700 text-right tabular-nums">
          {formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'active_positions',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Active Positions
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = row.getValue('active_positions') as number;
      const formatted = new Intl.NumberFormat('en-US').format(value);
      return (
        <div className="text-sm text-gray-700 text-right tabular-nums">
          {formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'total_current_value',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Current Value
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(
        parseFloat(row.getValue('total_current_value'))
      );
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div className="text-right">
          <div className="text-sm text-gray-700 tabular-nums flex justify-end w-full">
            <span className="mr-auto">$</span>
            <span>{formatted.replace('$', '')}</span>
          </div>
        </div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = parseFloat(rowA.getValue(columnId));
      const b = parseFloat(rowB.getValue(columnId));
      return a - b;
    }
  },
  {
    accessorKey: 'overall_gain',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Overall PnL (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(parseFloat(row.getValue('overall_gain')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      const color = amount >= 0 ? 'text-green-600' : 'text-red-600';
      return (
        <div className="text-right">
          <div className={`text-sm ${color} tabular-nums flex justify-end w-full`}>
            <span className="mr-auto">$</span>
            <span>{formatted.replace('$', '')}</span>
          </div>
        </div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = parseFloat(rowA.getValue(columnId));
      const b = parseFloat(rowB.getValue(columnId));
      return a - b;
    }
  }
];
