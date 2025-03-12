'use client';

import React, { useState } from 'react';
import { usePolymarketData } from '@/context/DataContext';
import { PriceData } from '@/utils/types';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { SortingState } from '@tanstack/react-table';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, StarIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { tableStyles } from '@/lib/table-styles';
import { usePrivy } from '@privy-io/react-auth';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { toast } from '@/components/ui/Toasts/use-toast';

export function HomePriceCards() {
  const { priceQuery, updateFavorite } = usePolymarketData();
  const { data: priceData = [], isLoading } = priceQuery;
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'change1', desc: true }
  ]);
  const [showDialog, setShowDialog] = useState(false);
  const { authenticated, login } = usePrivy();

  // Use local state for prices to enable optimistic updates
  const [localPrices, setLocalPrices] = useState<PriceData[]>(priceData);

  // Track which prices are being favorited to show loading state
  const [favoritingPriceIds, setFavoritingPriceIds] = useState<Set<string>>(
    new Set()
  );

  // Sync local state with priceData when it changes
  React.useEffect(() => {
    if (priceData.length > 0) {
      setLocalPrices(priceData);
    }
  }, [priceData]);

  // Function to handle favoriting an outcome
  const handleFavoriteClick = React.useCallback(
    async (price: PriceData) => {
      if (!authenticated) {
        setShowDialog(true);
        return;
      }

      if (!price.token_id) {
        console.error('Missing token_id for price:', price);
        toast({
          title: 'Error',
          description: 'Cannot favorite this outcome - missing token ID',
          variant: 'destructive',
          duration: 3000
        });
        return;
      }

      // Add to favoriting set to show loading state
      setFavoritingPriceIds((prev) => {
        const newSet = new Set(prev);
        newSet.add(price.token_id);
        return newSet;
      });

      try {
        // Use token_id for favoriting
        await updateFavorite({
          priceId: price.token_id,
          isFavorite: !price.isFavorite
        });

        // Manually update the isFavorite state in the local prices
        setLocalPrices((prevPrices) =>
          prevPrices.map((p) =>
            p.token_id === price.token_id
              ? { ...p, isFavorite: !price.isFavorite }
              : p
          )
        );
      } catch (error) {
        console.error('Error updating favorite:', error);
        toast({
          title: 'Error',
          description: 'Failed to update favorite',
          variant: 'destructive',
          duration: 3000
        });
      } finally {
        // Remove from favoriting set
        setFavoritingPriceIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(price.token_id);
          return newSet;
        });
      }
    },
    [authenticated, updateFavorite, setShowDialog]
  );

  // Process the data to group by sub_market and prepare for display
  const processedData = React.useMemo(() => {
    // First, group by event_id and sub_market to handle cases where the same sub_market
    // appears in different events
    const groupedByEventAndSubMarket: Record<string, PriceData[]> = {};

    // Group prices by event_id and sub_market
    localPrices.forEach((price) => {
      const key = `${price.event_id}_${price.sub_market}`;
      if (!groupedByEventAndSubMarket[key]) {
        groupedByEventAndSubMarket[key] = [];
      }
      groupedByEventAndSubMarket[key].push(price);
    });

    // Process each group to create rows
    const rows = Object.entries(groupedByEventAndSubMarket).map(
      ([key, prices]) => {
        // Sort outcomes so similar outcomes appear on the same side
        const sortedPrices = [...prices].sort((a, b) => {
          const aLower = a.outcome.toLowerCase();
          const bLower = b.outcome.toLowerCase();
          // Common binary outcomes to check
          const yesPatterns = ['yes', 'true', '1'];
          const noPatterns = ['no', 'false', '0'];

          // Check if outcome matches yes/no patterns
          const aIsYes = yesPatterns.some((pattern) =>
            aLower.includes(pattern)
          );
          const aIsNo = noPatterns.some((pattern) => aLower.includes(pattern));
          const bIsYes = yesPatterns.some((pattern) =>
            bLower.includes(pattern)
          );
          const bIsNo = noPatterns.some((pattern) => bLower.includes(pattern));

          // If both match patterns, sort yes first
          if ((aIsYes || aIsNo) && (bIsYes || bIsNo)) {
            return aIsYes ? -1 : 1;
          }

          // If only one matches, put it first
          if (aIsYes || aIsNo) return -1;
          if (bIsYes || bIsNo) return 1;

          // Default to alphabetical sorting
          return aLower.localeCompare(bLower);
        });

        // Create a row with all the necessary data
        return {
          subMarket: sortedPrices[0]?.sub_market || '',
          event: sortedPrices[0]?.market || '',
          event_id: sortedPrices[0]?.event_id || '',
          event_icon: sortedPrices[0]?.event_icon || '',
          icon: sortedPrices[0]?.icon || '',
          outcome1: sortedPrices[0]?.outcome || '',
          price1: sortedPrices[0]?.latest_price || 0,
          change1: sortedPrices[0]?.pct_change_24h || 0,
          outcome2: sortedPrices[1]?.outcome || '',
          price2: sortedPrices[1]?.latest_price || 0,
          change2: sortedPrices[1]?.pct_change_24h || 0,
          // Store the original price objects for reference
          priceObj1: sortedPrices[0],
          priceObj2: sortedPrices[1]
        };
      }
    );

    // Show top 10 rows on homepage
    return rows.slice(0, 10);
  }, [localPrices]);

  // Define columns for the DataTable
  const columns = React.useMemo<ColumnDef<any>[]>(() => {
    const cols: ColumnDef<any>[] = [];

    // Event column (always shown on homepage)
    cols.push({
      accessorKey: 'event',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Event
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2 min-w-[200px]">
          {row.original.event_icon && (
            <img
              src={row.original.event_icon}
              alt={row.original.event}
              className="w-4 h-4 mr-2 rounded-full flex-shrink-0"
            />
          )}
          <a
            href={`/markets/${row.original.event_id}`}
            className={tableStyles.cell.link}
          >
            {row.original.event}
          </a>
        </div>
      )
    });

    // Market column
    cols.push({
      accessorKey: 'subMarket',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Market
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.icon && (
            <img
              src={row.original.icon}
              alt={row.original.subMarket}
              className="h-4 w-4 rounded-full"
            />
          )}
          <span className="text-xs text-gray-700">
            {row.original.subMarket}
          </span>
        </div>
      )
    });

    // Outcome 1
    cols.push({
      accessorKey: 'outcome1',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Outcome
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const priceObj = row.original.priceObj1;

        // Skip rendering the favorite button if no price object
        if (!priceObj) {
          return (
            <div className="flex items-center gap-2">
              <div className="text-xs text-gray-700">
                {row.original.outcome1}
              </div>
            </div>
          );
        }

        // Find the current state in localPrices
        const currentPrice = localPrices.find(
          (p) => p.token_id === priceObj.token_id
        );
        const isFavorite = currentPrice?.isFavorite || false;
        const isLoading = favoritingPriceIds.has(priceObj.token_id);

        return (
          <div className="flex items-center gap-2">
            <div className="text-xs text-gray-700">{row.original.outcome1}</div>
            <button
              onClick={() => handleFavoriteClick(priceObj)}
              disabled={isLoading}
              className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isFavorite ? (
                <StarIcon className="h-4 w-4 text-yellow-400" />
              ) : (
                <StarIcon className="h-4 w-4 text-gray-300" />
              )}
            </button>
          </div>
        );
      }
    });

    // Price 1
    cols.push({
      accessorKey: 'price1',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Price
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const price = row.original.price1;
        return (
          <div className="text-xs text-gray-700 tabular-nums">
            {price < 1
              ? (price * 100).toFixed(1) + '¢'
              : '$' + price.toFixed(3)}
          </div>
        );
      }
    });

    // Change 1
    cols.push({
      accessorKey: 'change1',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          24h Change
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const change = row.original.change1;
        const color =
          change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : '';
        return (
          <div className={`text-xs ${color} tabular-nums`}>
            {change > 0 ? '+' : ''}
            {change.toLocaleString('en-US', {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1
            })}
            %
          </div>
        );
      }
    });

    // Outcome 2
    cols.push({
      accessorKey: 'outcome2',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Outcome
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const priceObj = row.original.priceObj2;

        // Skip rendering the favorite button if no price object
        if (!priceObj) {
          return (
            <div className="flex items-center gap-2">
              <div className="text-xs text-gray-700">
                {row.original.outcome2}
              </div>
            </div>
          );
        }

        // Find the current state in localPrices
        const currentPrice = localPrices.find(
          (p) => p.token_id === priceObj.token_id
        );
        const isFavorite = currentPrice?.isFavorite || false;
        const isLoading = favoritingPriceIds.has(priceObj.token_id);

        return (
          <div className="flex items-center gap-2">
            <div className="text-xs text-gray-700">{row.original.outcome2}</div>
            <button
              onClick={() => handleFavoriteClick(priceObj)}
              disabled={isLoading}
              className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isFavorite ? (
                <StarIcon className="h-4 w-4 text-yellow-400" />
              ) : (
                <StarIcon className="h-4 w-4 text-gray-300" />
              )}
            </button>
          </div>
        );
      }
    });

    // Price 2
    cols.push({
      accessorKey: 'price2',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Price
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const price = row.original.price2;
        return (
          <div className="text-xs text-gray-700 tabular-nums">
            {price < 1
              ? (price * 100).toFixed(1) + '¢'
              : '$' + price.toFixed(3)}
          </div>
        );
      }
    });

    // Change 2
    cols.push({
      accessorKey: 'change2',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          24h Change
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const change = row.original.change2;
        const color =
          change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : '';
        return (
          <div className={`text-xs ${color} tabular-nums`}>
            {change > 0 ? '+' : ''}
            {change.toLocaleString('en-US', {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1
            })}
            %
          </div>
        );
      }
    });

    return cols;
  }, [favoritingPriceIds, handleFavoriteClick, localPrices]);

  return (
    <>
      <h2 className="text-2xl font-bold mb-4 text-gray-900">Current Prices</h2>
      <div className="mb-6">
        <DataTable
          columns={columns}
          data={processedData}
          sorting={sorting}
          onSortingChange={setSorting}
          pageSize={10}
          isLoading={isLoading}
        />
      </div>

      {/* Login Dialog */}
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
