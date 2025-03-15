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
import EventFilter from '../../ui/Filters/EventFilter';
import MarketFilter from '../../ui/Filters/MarketFilter';
import OutcomeFilter from '../../ui/Filters/OutcomeFilter';
import PriceRangeFilter from '../../ui/Filters/PriceRangeFilter';
import ChangeRangeFilter from '../../ui/Filters/ChangeRangeFilter';

export function TerminalPriceTable() {
  const { priceQuery, updateFavorite } = usePolymarketData();
  const { data: priceData = [], isLoading } = priceQuery;
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'change1', desc: true }
  ]);
  const [showDialog, setShowDialog] = useState(false);
  const { authenticated, login } = usePrivy();

  // Add pagination state
  const [pageSize, setPageSize] = useState(10);

  // Use local state for prices to enable optimistic updates
  const [localPrices, setLocalPrices] = useState<PriceData[]>(priceData);

  // Add filter states
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([]);
  const [selectedOutcomes, setSelectedOutcomes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Add price range filter state
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1]);

  // Add change range filter state with more reasonable defaults
  const [changeRange, setChangeRange] = useState<[number, number]>([-50, 50]);

  // Track which prices are being favorited to show loading state
  const [favoritingPriceIds, setFavoritingPriceIds] = useState<Set<string>>(
    new Set()
  );

  // Sync local state with priceData when it changes
  React.useEffect(() => {
    if (priceData.length > 0) {
      setLocalPrices(priceData);

      // Calculate min and max prices from the data
      const validPrices: number[] = [];
      const validChanges: number[] = [];

      priceData.forEach((price: PriceData) => {
        if (typeof price.latest_price === 'number') {
          validPrices.push(price.latest_price);
        }
        if (typeof price.pct_change_24h === 'number') {
          validChanges.push(price.pct_change_24h);
        }
      });

      if (validPrices.length > 0) {
        const minPrice = Math.min(...validPrices);
        const maxPrice = Math.max(...validPrices);
        setPriceRange([minPrice, maxPrice]);
      }

      if (validChanges.length > 0) {
        const minChange = Math.min(...validChanges);
        const maxChange = Math.max(...validChanges);
        setChangeRange([minChange, maxChange]);
      }
    }
  }, [priceData]);

  // Extract unique events, markets, and outcomes for filters
  const uniqueEvents = React.useMemo(() => {
    const eventSet = new Set<string>();
    localPrices.forEach((price) => {
      if (price.market) eventSet.add(price.market);
    });
    return Array.from(eventSet).sort();
  }, [localPrices]);

  const uniqueMarkets = React.useMemo(() => {
    const marketSet = new Set<string>();
    localPrices.forEach((price) => {
      if (price.sub_market) marketSet.add(price.sub_market);
    });
    return Array.from(marketSet).sort();
  }, [localPrices]);

  const uniqueOutcomes = React.useMemo(() => {
    const outcomeSet = new Set<string>();
    localPrices.forEach((price) => {
      if (price.outcome) outcomeSet.add(price.outcome);
    });
    return Array.from(outcomeSet).sort();
  }, [localPrices]);

  // Calculate min and max prices for the slider
  const priceRangeExtents = React.useMemo(() => {
    const validPrices: number[] = [];
    localPrices.forEach((price: PriceData) => {
      if (typeof price.latest_price === 'number') {
        validPrices.push(price.latest_price);
      }
    });

    if (validPrices.length === 0) return { min: 0, max: 1 };

    return {
      min: Math.min(...validPrices),
      max: Math.max(...validPrices)
    };
  }, [localPrices]);

  // Calculate min and max changes for the slider
  const changeRangeExtents = React.useMemo(() => {
    const validChanges: number[] = [];
    localPrices.forEach((price: PriceData) => {
      if (typeof price.pct_change_24h === 'number') {
        validChanges.push(price.pct_change_24h);
      }
    });

    if (validChanges.length === 0) return { min: -100, max: 100 };

    // Cap the minimum at -100% and maximum at 500% for better slider usability
    // while still allowing filtering of extreme values
    const rawMin = Math.min(...validChanges);
    const rawMax = Math.max(...validChanges);

    return {
      min: Math.max(rawMin, -100),
      max: Math.min(rawMax, 500)
    };
  }, [localPrices]);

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

  // Apply filters to the data
  const filteredPrices = React.useMemo(() => {
    // Store the actual min/max values for filtering
    // This ensures we can filter correctly even when the slider is capped
    const actualMinChange = changeRange[0];
    const actualMaxChange = changeRange[1];

    return localPrices.filter((price) => {
      const matchesEvent =
        selectedEvents.length === 0 ||
        selectedEvents.includes(price.market || '');
      const matchesMarket =
        selectedMarkets.length === 0 ||
        selectedMarkets.includes(price.sub_market || '');
      const matchesOutcome =
        selectedOutcomes.length === 0 ||
        selectedOutcomes.includes(price.outcome || '');
      const matchesSearch =
        !searchQuery ||
        (price.market &&
          price.market.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (price.sub_market &&
          price.sub_market.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (price.outcome &&
          price.outcome.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesPriceRange =
        price.latest_price >= priceRange[0] &&
        price.latest_price <= priceRange[1];

      // Special handling for change range when max is capped at 500%
      const matchesChangeRange =
        price.pct_change_24h >= actualMinChange &&
        (actualMaxChange < 500
          ? price.pct_change_24h <= actualMaxChange
          : true);

      return (
        matchesEvent &&
        matchesMarket &&
        matchesOutcome &&
        matchesSearch &&
        matchesPriceRange &&
        matchesChangeRange
      );
    });
  }, [
    localPrices,
    selectedEvents,
    selectedMarkets,
    selectedOutcomes,
    searchQuery,
    priceRange,
    changeRange
  ]);

  // Process the data to group by sub_market and prepare for display
  const processedData = React.useMemo(() => {
    // First, group by event_id and sub_market to handle cases where the same sub_market
    // appears in different events
    const groupedByEventAndSubMarket: Record<string, PriceData[]> = {};

    // Group prices by event_id and sub_market
    filteredPrices.forEach((price) => {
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

    // Return all rows instead of just the first 10
    return rows;
  }, [filteredPrices]);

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

      {/* Add filters section */}
      <div className="mb-6">
        {/* First row: Events, Markets, Outcomes */}
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="w-full md:w-1/3">
            <EventFilter
              events={uniqueEvents}
              selectedEvents={selectedEvents}
              onSelect={setSelectedEvents}
              className="w-full"
            />
          </div>
          <div className="w-full md:w-1/3">
            <MarketFilter
              markets={uniqueMarkets}
              selectedMarkets={selectedMarkets}
              onSelect={setSelectedMarkets}
              className="w-full"
            />
          </div>
          <div className="w-full md:w-1/3">
            <OutcomeFilter
              outcomes={uniqueOutcomes}
              selectedOutcomes={selectedOutcomes}
              onSelect={setSelectedOutcomes}
              className="w-full"
            />
          </div>
        </div>

        {/* Second row: Search, Price Range, 24h Change */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="w-full md:w-1/3">
            <input
              type="search"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none text-gray-900 text-sm transition-colors"
            />
          </div>
          <div className="w-full md:w-1/3">
            <PriceRangeFilter
              minPrice={priceRangeExtents.min}
              maxPrice={priceRangeExtents.max}
              currentRange={priceRange}
              onRangeChange={setPriceRange}
              className="w-full"
            />
          </div>
          <div className="w-full md:w-1/3">
            <ChangeRangeFilter
              minChange={changeRangeExtents.min}
              maxChange={changeRangeExtents.max}
              currentRange={changeRange}
              onRangeChange={setChangeRange}
              className="w-full"
            />
          </div>
        </div>
      </div>

      <div className="mb-6">
        <DataTable
          columns={columns}
          data={processedData}
          sorting={sorting}
          onSortingChange={setSorting}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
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
