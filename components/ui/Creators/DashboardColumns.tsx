'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import Link from 'next/link';
import { tableStyles } from '@/lib/table-styles';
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
import { Loader2, StarIcon } from 'lucide-react';
import { CreatorData } from '@/utils/types';

export const CreatorColumns: ColumnDef<CreatorData>[] = [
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
    cell: ({ row }) => {
      const creator = row.original;
      return (
        <div className="flex items-center min-w-[200px]">
          {creator.creator_image && (
            <img
              src={creator.creator_image}
              alt={creator.creator_name}
              className="w-8 h-8 mr-2 rounded-full flex-shrink-0"
            />
          )}
          <div className="flex items-center gap-2">
            <Link
              href={`/creators/${encodeURIComponent(row.getValue('creator_name'))}`}
              className={`${tableStyles.cell.link} break-words whitespace-normal max-w-xl text-lg font-medium`}
            >
              {row.getValue('creator_name')}
            </Link>
            {creator.creator_url && (
              <a
                href={creator.creator_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-gray-400 transition-colors flex-shrink-0"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z" />
                </svg>
              </a>
            )}
          </div>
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
            Total Markets
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      );
    },
    cell: ({ row, table }) => {
      const value = row.getValue('market_count') as number;
      const formatted = new Intl.NumberFormat('en-US').format(value);

      // Calculate max value for the column
      const allValues = table
        .getRowModel()
        .rows.map((r) => r.getValue('market_count') as number);
      const maxValue = Math.max(...allValues);
      const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;

      return (
        <div className="flex flex-col gap-1">
          <div className="relative w-full h-1.5">
            <div className="absolute inset-0 rounded-full bg-gray-100">
              {percentage > 0 && (
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-emerald-500"
                  style={{ width: `${percentage}%` }}
                />
              )}
            </div>
          </div>
          <div className="text-emerald-600 text-right tabular-nums text-xs font-medium pr-2">
            {formatted}
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'active_market_count',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={`${tableStyles.headerButton} justify-end`}
        >
          <div className="flex items-center">
            Active Markets
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      );
    },
    cell: ({ row, table }) => {
      const value = row.getValue('active_market_count') as number;
      const formatted = new Intl.NumberFormat('en-US').format(value);

      // Calculate max value for the column
      const allValues = table
        .getRowModel()
        .rows.map((r) => r.getValue('active_market_count') as number);
      const maxValue = Math.max(...allValues);
      const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;

      return (
        <div className="flex flex-col gap-1">
          <div className="relative w-full h-1.5">
            <div className="absolute inset-0 rounded-full bg-gray-100">
              {percentage > 0 && (
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-emerald-500"
                  style={{ width: `${percentage}%` }}
                />
              )}
            </div>
          </div>
          <div className="text-emerald-600 text-right tabular-nums text-xs font-medium pr-2">
            {formatted}
          </div>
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
    cell: ({ row, table }) => {
      const amount = row.getValue('total_volume') as number;
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);

      // Calculate max value for the column
      const allValues = table
        .getRowModel()
        .rows.map((r) => r.getValue('total_volume') as number);
      const maxValue = Math.max(...allValues);
      const percentage = maxValue > 0 ? (amount / maxValue) * 100 : 0;

      return (
        <div className="flex flex-col gap-1">
          <div className="relative w-full h-1.5">
            <div className="absolute inset-0 rounded-full bg-gray-100">
              {percentage > 0 && (
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-emerald-500"
                  style={{ width: `${percentage}%` }}
                />
              )}
            </div>
          </div>
          <div className="text-emerald-600 text-right tabular-nums text-xs font-medium pr-2">
            {formatted}
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'open_interest',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={`${tableStyles.headerButton} justify-end`}
        >
          <div className="flex items-center">
            Open Interest
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      );
    },
    cell: ({ row, table }) => {
      const amount = row.getValue('open_interest') as number;
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);

      // Calculate max value for the column
      const allValues = table
        .getRowModel()
        .rows.map((r) => r.getValue('open_interest') as number);
      const maxValue = Math.max(...allValues);
      const percentage = maxValue > 0 ? (amount / maxValue) * 100 : 0;

      return (
        <div className="flex flex-col gap-1">
          <div className="relative w-full h-1.5">
            <div className="absolute inset-0 rounded-full bg-gray-100">
              {percentage > 0 && (
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-emerald-500"
                  style={{ width: `${percentage}%` }}
                />
              )}
            </div>
          </div>
          <div className="text-emerald-600 text-right tabular-nums text-xs font-medium pr-2">
            {formatted}
          </div>
        </div>
      );
    }
  }
];
