import React, { useState, useEffect } from 'react';
import { PriceData } from '@/utils/types';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { SortingState } from '@tanstack/react-table';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { usePrivy } from '@privy-io/react-auth';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';

interface PriceCardsTableProps {
  currentPrices: PriceData[] | { data: PriceData[] };
  isLoading?: boolean;
  showAllMarkets?: boolean;
  toggleShowAllMarkets?: () => void;
}

export function PriceCardsTable({
  currentPrices,
  isLoading = false,
  showAllMarkets = false,
  toggleShowAllMarkets
}: PriceCardsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [showDialog, setShowDialog] = useState(false);
  const { authenticated, login, user, getAccessToken } = usePrivy();

  // Normalize the currentPrices data structure
  const normalizedPrices = React.useMemo(() => {
    if (Array.isArray(currentPrices)) {
      return currentPrices;
    } else if (
      currentPrices &&
      typeof currentPrices === 'object' &&
      'data' in currentPrices
    ) {
      return currentPrices.data;
    }
    return [];
  }, [currentPrices]);

  // Use the normalized prices for local state
  const [localPrices, setLocalPrices] = useState<PriceData[]>([]);

  // Fetch favorites and update local prices
  useEffect(() => {
    setLocalPrices(normalizedPrices);
  }, [normalizedPrices, authenticated, user]);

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
      groupedByEventAndSubMarket[key].push({
        ...price
      });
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

    // Sort rows by status (Active first) then by price (highest first)
    const sortedRows = rows.sort((a, b) => {
      // Get status from the first price object
      const statusA = a.priceObj1?.status;
      const statusB = b.priceObj1?.status;

      // Handle different status formats and determine if active
      const isActiveA =
        typeof statusA === 'boolean'
          ? statusA
          : typeof statusA === 'string'
            ? statusA === 'true' || statusA === 'Active'
            : false;
      const isActiveB =
        typeof statusB === 'boolean'
          ? statusB
          : typeof statusB === 'string'
            ? statusB === 'true' || statusB === 'Active'
            : false;

      // Sort by status first (Active markets first)
      if (isActiveA && !isActiveB) return -1;
      if (!isActiveA && isActiveB) return 1;

      // If same status, sort by price (highest first)
      // Sort by the first outcome's price (typically "Yes") since that's more meaningful
      const priceA = Number(a.price1) || 0;
      const priceB = Number(b.price1) || 0;

      // Sort by highest price first (descending order)
      return priceB - priceA;
    });

    // Return sorted rows
    return sortedRows;
  }, [localPrices]);

  // Define columns for the DataTable
  const columns = React.useMemo<ColumnDef<any>[]>(() => {
    const cols: ColumnDef<any>[] = [];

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

    // Status column right after market
    cols.push({
      accessorKey: 'status',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        // Get status from the first price object
        const status = row.original.priceObj1?.status;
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

        if (!priceObj) {
          return (
            <div className="flex items-center gap-2">
              <div className="text-xs text-gray-700">
                {row.original.outcome1}
              </div>
            </div>
          );
        }

        return (
          <div className="flex items-center gap-2">
            <div className="text-xs text-gray-700">{row.original.outcome1}</div>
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

        if (!priceObj) {
          return (
            <div className="flex items-center gap-2">
              <div className="text-xs text-gray-700">
                {row.original.outcome2}
              </div>
            </div>
          );
        }

        return (
          <div className="flex items-center gap-2">
            <div className="text-xs text-gray-700">{row.original.outcome2}</div>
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
  }, []);

  // Set a fixed pageSize of 10
  const pageSize = 10;

  return (
    <>
      <h2 className="text-2xl font-display mb-6 text-gray-800 border-b pb-2 border-gray-200">
        Current Prices
      </h2>
      <div className="mb-6">
        <DataTable
          columns={columns}
          data={processedData}
          sorting={sorting}
          onSortingChange={setSorting}
          pageSize={pageSize}
          isLoading={isLoading}
        />
        {toggleShowAllMarkets && processedData.length > 10 && (
          <div className="mt-4 text-center">
            <Button
              onClick={toggleShowAllMarkets}
              className="bg-[#1652f0] text-white hover:bg-[#1652f0]/90 text-xs px-3 py-1.5 rounded-full"
            >
              {showAllMarkets ? '- Show Less Markets' : '+ Show All Markets'}
            </Button>
          </div>
        )}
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
