'use client';

import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, StarIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { tableStyles } from '@/lib/table-styles';
import { usePrivy } from '@privy-io/react-auth';
import { usePolymarketData } from '@/context/DataContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';

export interface CategoryLeaderboardItem {
  rank: number;
  tag: string;
  trader: string;
  trader_name: string;
  total_positions: number;
  active_positions: number;
  win_rate: number;
  win_amount: number;
  loss_amount: number;
  total_current_value: number;
  overall_gain: number;
  isFavorite?: boolean;
}

export const CategoryLeaderboardColumns: ColumnDef<CategoryLeaderboardItem>[] =
  [
    {
      id: 'favorite',
      header: '',
      size: 40,
      cell: ({ row }) => {
        const [showDialog, setShowDialog] = React.useState(false);
        const [isLoading, setIsLoading] = React.useState(false);
        const { authenticated, login } = usePrivy();
        const { updateFavorite } = usePolymarketData();

        const isFavorite = row.original.isFavorite ?? false;

        const handleFavoriteClick = async () => {
          if (!authenticated) {
            setShowDialog(true);
            return;
          }

          setIsLoading(true);
          try {
            await updateFavorite({
              traderId: row.original.trader,
              isFavorite: !isFavorite
            });
          } finally {
            setIsLoading(false);
          }
        };

        return (
          <>
            <button
              onClick={handleFavoriteClick}
              disabled={isLoading}
              className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-50"
            >
              {isLoading ? (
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
      accessorKey: 'rank',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButton}
          >
            Rank
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const value = row.getValue('rank') as number;
        const formatted = new Intl.NumberFormat('en-US').format(value);
        return <div className="text-right text-gray-700">{formatted}</div>;
      }
    },
    {
      accessorKey: 'trader_name',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButton}
          >
            Trader
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const trader = row.original.trader;
        const traderName = row.original.trader_name || trader;

        let displayName = traderName;
        if (
          traderName.length > 15 &&
          (traderName.startsWith('0x') || traderName.startsWith('Anon'))
        ) {
          displayName = `${traderName.substring(0, 4)}...${traderName.substring(traderName.length - 4)}`;
        }

        return (
          <Link href={`/traders/${trader}`} className={tableStyles.cell.link}>
            {displayName}
          </Link>
        );
      }
    },
    {
      accessorKey: 'total_positions',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Total Positions
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const value = row.getValue('total_positions') as number;
        return <div className="text-right text-gray-700">{value}</div>;
      }
    },
    {
      accessorKey: 'active_positions',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Active
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const value = row.getValue('active_positions') as number;
        return <div className="text-right text-gray-700">{value}</div>;
      }
    },
    {
      accessorKey: 'total_current_value',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Current Value
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const value = row.getValue('total_current_value') as number;
        const formatted = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(Math.round(value));
        return <div className="text-right text-gray-700">{formatted}</div>;
      }
    },
    {
      accessorKey: 'win_rate',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Win Rate
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      size: 90,
      cell: ({ row, table }) => {
        const value = (row.getValue('win_rate') as number) * 100;

        // Get max and min values for the column
        const values = table
          .getRowModel()
          .rows.map((r) => (r.getValue('win_rate') as number) * 100);
        const maxValue = Math.max(...values);
        const minValue = Math.min(...values);

        // Calculate color intensity (0 to 1)
        const percentage = (value - minValue) / (maxValue - minValue || 1); // Avoid division by zero

        // Create a lighter green background for better text contrast
        const backgroundColor = `rgba(34, 197, 94, ${0.3 + percentage * 0.7})`; // green-500 with variable opacity

        return (
          <div className="flex justify-end pr-2">
            <span
              className="px-2 py-0.5 rounded text-xs font-semibold text-green-900 bg-opacity-80"
              style={{ backgroundColor }}
            >
              {value.toFixed(1)}%
            </span>
          </div>
        );
      }
    },
    {
      accessorKey: 'win_amount',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Gains
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      size: 150,
      cell: ({ row, table }) => {
        const amount = row.getValue('win_amount') as number;
        const roundedAmount = Math.round(amount);
        const formatted = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(Math.abs(roundedAmount));

        // Calculate max absolute value for the column
        const allValues = table
          .getRowModel()
          .rows.map((r) => r.getValue('win_amount') as number);
        const maxAbsValue = Math.max(...allValues.map(Math.abs));
        const percentage =
          maxAbsValue > 0 ? (Math.abs(roundedAmount) / maxAbsValue) * 100 : 0;

        const barColor = 'bg-emerald-500';
        const textColor = 'text-emerald-600';

        return (
          <div className="flex flex-col gap-1">
            <div className="relative w-full h-1.5">
              <div className="absolute inset-0 rounded-full bg-gray-100">
                {percentage > 0 && (
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full ${barColor}`}
                    style={{ width: `${percentage}%` }}
                  />
                )}
              </div>
            </div>
            <div
              className={`text-xs text-right font-medium tabular-nums pr-2 ${textColor}`}
            >
              ${formatted.replace('$', '')}
            </div>
          </div>
        );
      }
    },
    {
      accessorKey: 'loss_amount',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Losses
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      size: 150,
      cell: ({ row, table }) => {
        const amount = row.getValue('loss_amount') as number;
        const roundedAmount = Math.round(Math.abs(amount)); // Take absolute value for display
        const formatted = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(roundedAmount);

        // Calculate max absolute value for the column
        const allValues = table
          .getRowModel()
          .rows.map((r) => Math.abs(r.getValue('loss_amount') as number));
        const maxAbsValue = Math.max(...allValues);
        const percentage =
          maxAbsValue > 0 ? (roundedAmount / maxAbsValue) * 100 : 0;

        const barColor = 'bg-red-500';
        const textColor = 'text-red-600';

        return (
          <div className="flex flex-col gap-1">
            <div className="relative w-full h-1.5">
              <div className="absolute inset-0 rounded-full bg-gray-100">
                {percentage > 0 && (
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full ${barColor}`}
                    style={{ width: `${percentage}%` }}
                  />
                )}
              </div>
            </div>
            <div
              className={`text-xs text-right font-medium tabular-nums pr-2 ${textColor}`}
            >
              ${formatted.replace('$', '')}
            </div>
          </div>
        );
      }
    },
    {
      accessorKey: 'overall_gain',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Overall PnL
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      size: 150,
      cell: ({ row, table }) => {
        const amount = row.getValue('overall_gain') as number;
        const roundedAmount = Math.round(amount);
        const formatted = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(Math.abs(roundedAmount));

        // Calculate max absolute value for the column
        const allValues = table
          .getRowModel()
          .rows.map((r) => r.getValue('overall_gain') as number);
        const maxAbsValue = Math.max(...allValues.map(Math.abs));
        const percentage =
          maxAbsValue > 0 ? (Math.abs(roundedAmount) / maxAbsValue) * 100 : 0;

        const barColor =
          roundedAmount > 0
            ? 'bg-emerald-500'
            : roundedAmount < 0
              ? 'bg-red-500'
              : 'bg-gray-200';
        const textColor =
          roundedAmount > 0
            ? 'text-emerald-600'
            : roundedAmount < 0
              ? 'text-red-600'
              : 'text-gray-600';

        return (
          <div className="flex flex-col gap-1">
            <div className="relative w-full h-1.5">
              <div className="absolute inset-0 rounded-full bg-gray-100">
                {percentage > 0 && (
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full ${barColor}`}
                    style={{ width: `${percentage}%` }}
                  />
                )}
              </div>
            </div>
            <div
              className={`text-xs text-right font-medium tabular-nums pr-2 ${textColor}`}
            >
              {roundedAmount < 0 ? '-' : ''}${formatted.replace('$', '')}
            </div>
          </div>
        );
      }
    }
  ];
