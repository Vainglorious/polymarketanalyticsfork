'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, StarIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { TraderPnlItem } from '@/utils/types';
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
import { track } from '@vercel/analytics';

interface DashboardColumnsProps {
  showTraderTags: boolean;
}

export const DashboardColumns = ({
  showTraderTags
}: DashboardColumnsProps): ColumnDef<TraderPnlItem>[] => [
  {
    id: 'favorite',
    header: '',
    size: 80,
    cell: ({ row }) => {
      const [showDialog, setShowDialog] = React.useState(false);
      const [isLoading, setIsLoading] = React.useState(false);
      const { authenticated, login } = usePrivy();
      const { updateFavorite } = usePolymarketData();

      const isFavorite = row.original.isFavorite ?? false;
      const traderAddress = row.original.trader;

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

      const handlePolyculeClick = () => {
        track('CopyTradeClick', {
          source: 'trader_list',
          trader: traderAddress
        });
        window.open(`https://polycule.trade/copy/${traderAddress}`, '_blank');
      };

      return (
        <>
          <div className="flex items-center gap-1">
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

             {/*<button
              onClick={handlePolyculeClick}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              title="Copy trade on Polycule"
            >
              <img
                src="/polycule.jpg"
                alt="Polycule"
                className="h-5 w-5 rounded-full object-cover"
                style={{
                  display: 'block',
                  minWidth: '20px',
                  minHeight: '20px',
                  backgroundColor: '#f0f0f0'
                }}
                onError={(e) => {
                  console.error('Polycule image failed to load');
                  // Show a fallback text/icon
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent && !parent.querySelector('.polycule-fallback')) {
                    const fallback = document.createElement('div');
                    fallback.className = 'polycule-fallback';
                    fallback.style.cssText =
                      'width: 20px; height: 20px; background: #4f46e5; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; font-weight: bold;';
                    fallback.textContent = 'P';
                    parent.appendChild(fallback);
                  }
                }}
                onLoad={() =>
                  console.log(
                    'Polycule image loaded successfully for:',
                    traderAddress
                  )
                }
              />
            </button> */}
          </div>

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
          className={tableStyles.headerButton}
        >
          Rank
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    size: 60,
    cell: ({ row }) => {
      const rank = row.original.rank;
      const formatted = new Intl.NumberFormat('en-US').format(rank);
      return (
        <div className="text-xs text-right font-medium tabular-nums text-gray-900 pr-4">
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
          className={tableStyles.headerButton}
        >
          Trader
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const traderId = row.original.trader;
      const traderName = row.original.trader_name;
      let displayName;

      if (traderName.startsWith('Anon (')) {
        // Extract the address part and abbreviate it
        const address = traderName.match(/\((.*?)\)/)?.[1] || '';
        const abbreviatedAddress =
          address.length >= 16
            ? `${address.slice(0, 6)}...${address.slice(-3)}`
            : address;
        displayName = `Anon (${abbreviatedAddress})`;
      } else if (traderName.startsWith('0x') && traderName.length >= 16) {
        displayName = `${traderName.slice(0, 6)}...${traderName.slice(-4)}`;
      } else {
        displayName = traderName;
      }
      const tags = row.original.trader_tags;

      return (
        <div className={showTraderTags ? 'md:min-w-[220px]' : ''}>
          <div className="flex flex-col">
            <a href={`/traders/${traderId}`} className={tableStyles.cell.link}>
              {displayName}
            </a>
            {showTraderTags && tags && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tags.split(';').map((tag: string, index: number) => (
                  <span
                    key={index}
                    className="bg-gray-100 text-gray-600 text-[9px] font-normal px-1 py-0.5 rounded-full border border-gray-300"
                  >
                    {tag.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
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
    size: 100,
    cell: ({ row }) => {
      const value = row.getValue('total_positions') as number;
      const formatted = new Intl.NumberFormat('en-US').format(value);
      return (
        <div className="text-xs text-right font-medium tabular-nums text-gray-900 pr-4">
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
          className={tableStyles.headerButtonEnd}
        >
          Active Positions
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    size: 100,
    cell: ({ row }) => {
      const value = row.getValue('active_positions') as number;
      const formatted = new Intl.NumberFormat('en-US').format(value);
      return (
        <div className="text-xs text-right font-medium tabular-nums text-gray-900 pr-4">
          {formatted}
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
          Total Wins
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    size: 160,
    cell: ({ row, table }) => {
      const amount = Math.round(parseFloat(row.getValue('win_amount')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);

      // Get max value for the column
      const maxValue = Math.max(
        ...table
          .getRowModel()
          .rows.map((row) => parseFloat(row.getValue('win_amount')))
      );
      const percentage = (amount / maxValue) * 100;

      return (
        <div className="flex flex-col gap-1">
          <div className="relative w-full h-1.5">
            <div className="absolute inset-0 rounded-full bg-gray-100">
              <div
                className="absolute inset-y-0 left-0 bg-emerald-500 rounded-full"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
          <div className="text-xs text-right font-medium tabular-nums text-emerald-600 pr-2">
            {formatted}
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
          Total Losses
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    size: 160,
    cell: ({ row, table }) => {
      const amount = Math.round(parseFloat(row.getValue('loss_amount')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);

      // Get max value for the column
      const maxValue = Math.max(
        ...table
          .getRowModel()
          .rows.map((row) => Math.abs(parseFloat(row.getValue('loss_amount'))))
      );
      const percentage = (Math.abs(amount) / maxValue) * 100;

      return (
        <div className="flex flex-col gap-1">
          <div className="relative w-full h-1.5">
            <div className="absolute inset-0 rounded-full bg-gray-100">
              <div
                className="absolute inset-y-0 left-0 bg-red-500 rounded-full"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
          <div className="text-xs text-right font-medium tabular-nums text-red-600 pr-2">
            {formatted}
          </div>
        </div>
      );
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
      const value = parseFloat(row.getValue('win_rate')) * 100;

      // Get max and min values for the column
      const values = table
        .getRowModel()
        .rows.map((row) => parseFloat(row.getValue('win_rate')) * 100);
      const maxValue = Math.max(...values);
      const minValue = Math.min(...values);

      // Calculate color intensity (0 to 1)
      const percentage = (value - minValue) / (maxValue - minValue);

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
    size: 100,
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
        <div className="text-xs text-right font-medium tabular-nums text-gray-900 pr-4">
          {formatted}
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
    size: 140,
    cell: ({ row, table }) => {
      const amount = Math.round(parseFloat(row.getValue('overall_gain')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);

      // Get max and min values for the column
      const values = table
        .getRowModel()
        .rows.map((row) => parseFloat(row.getValue('overall_gain')));
      const maxValue = Math.max(...values);
      const minValue = Math.min(...values);

      // Calculate color intensity (0 to 1)
      const percentage = (amount - minValue) / (maxValue - minValue);

      // Create background colors with better text contrast
      let backgroundColor;
      if (amount >= 0) {
        backgroundColor = `rgba(34, 197, 94, ${0.3 + percentage * 0.7})`; // green-500 with variable opacity
      } else {
        backgroundColor = `rgba(239, 68, 68, ${0.3 + percentage * 0.7})`; // red-500 with variable opacity
      }

      return (
        <div className="flex justify-end pr-2">
          <span
            className={`px-2 py-0.5 rounded text-xs font-semibold ${amount >= 0 ? 'text-green-900' : 'text-red-900'}`}
            style={{ backgroundColor }}
          >
            {formatted}
          </span>
        </div>
      );
    }
  }
];
