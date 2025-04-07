'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { usePolymarketData } from '@/context/DataContext';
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
import { TerminalSidebar } from './TerminalSidebar';
import TagsInput from '@/components/ui/Search/TagsInput';

function TerminalPriceTable() {
  const { marketsTerminalQuery, updateFavorite } = usePolymarketData();
  const { data: terminalData = { data: [] }, isLoading } =
    marketsTerminalQuery();
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'change1', desc: true }
  ]);
  const [showDialog, setShowDialog] = useState(false);
  const { authenticated, login } = usePrivy();

  // Add pagination state
  const [pageSize, setPageSize] = useState(50); // Reduced from 100 to 50

  // Use local state for prices to enable optimistic updates
  const [localPrices, setLocalPrices] = useState<any[]>([]);

  // Add filter states
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([]);
  const [selectedOutcomes, setSelectedOutcomes] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('active'); // Default to active
  const [searchTags, setSearchTags] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Add price range filter state
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);

  // Add change range filter state with more reasonable defaults
  const [changeRange, setChangeRange] = useState<[number, number]>([-100, 100]);

  // Add sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Set default sidebar state based on screen size
  useEffect(() => {
    const handleResize = () => {
      // Check if we're on mobile (less than 768px width)
      const isMobile = window.innerWidth < 768;
      setIsSidebarOpen(!isMobile);
    };

    // Set initial state
    handleResize();

    // Add event listener for window resize
    window.addEventListener('resize', handleResize);

    // Clean up event listener on component unmount
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Track which prices are being favorited to show loading state
  const [favoritingPriceIds, setFavoritingPriceIds] = useState<Set<string>>(
    new Set()
  );

  // Add date filtering states
  const [startDateRange, setStartDateRange] = useState<
    [Date | null, Date | null]
  >([null, null]);
  const [endDateRange, setEndDateRange] = useState<[Date | null, Date | null]>([
    null,
    null
  ]);

  // Calculate min and max prices for the slider - memoized for performance
  const priceRangeExtents = useMemo(() => {
    // Initially return default values when no prices are loaded
    if (localPrices.length === 0) return { min: 0, max: 100 };

    // Don't recalculate for every price to improve performance
    const sampleSize = Math.min(localPrices.length, 100);
    const step = Math.max(1, Math.floor(localPrices.length / sampleSize));

    const validPrices: number[] = [];
    for (let i = 0; i < localPrices.length; i += step) {
      const price = localPrices[i];
      if (typeof price.latest_price === 'number') {
        validPrices.push(price.latest_price * 100);
      }
    }

    if (validPrices.length === 0) return { min: 0, max: 100 };

    return {
      min: Math.min(...validPrices),
      max: Math.max(...validPrices)
    };
  }, [localPrices]);

  // Sync local state with terminalData when it changes
  useEffect(() => {
    if (terminalData.data.length > 0) {
      setLocalPrices(terminalData.data);

      // Calculate min and max prices from the data - use sampling to improve performance
      const sampleSize = Math.min(terminalData.data.length, 100);
      const step = Math.max(
        1,
        Math.floor(terminalData.data.length / sampleSize)
      );

      const validPrices: number[] = [];
      const validChanges: number[] = [];

      for (let i = 0; i < terminalData.data.length; i += step) {
        const price = terminalData.data[i];
        if (typeof price.latest_price === 'number') {
          validPrices.push(price.latest_price * 100);
        }
        if (typeof price.pct_change_24h === 'number') {
          validChanges.push(price.pct_change_24h);
        }
      }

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
  }, [terminalData.data]);

  // First filter the prices based on status and date ranges - moved to useMemo
  const statusFilteredPrices = useMemo(() => {
    return localPrices.filter((price) => {
      if (!price) return false;

      const matchesStatus =
        selectedStatus === 'all' ||
        (selectedStatus === 'active' ? price.status : !price.status);

      // Date range filtering
      const startDate = price.startdate ? new Date(price.startdate) : null;
      const endDate = price.enddate ? new Date(price.enddate) : null;
      const matchesStartDateRange =
        (!startDateRange[0] || (startDate && startDate >= startDateRange[0])) &&
        (!startDateRange[1] || (startDate && startDate <= startDateRange[1]));
      const matchesEndDateRange =
        (!endDateRange[0] || (endDate && endDate >= endDateRange[0])) &&
        (!endDateRange[1] || (endDate && endDate <= endDateRange[1]));

      return matchesStatus && matchesStartDateRange && matchesEndDateRange;
    });
  }, [localPrices, selectedStatus, startDateRange, endDateRange]);

  // Extract unique events, markets, and outcomes from filtered prices
  const uniqueEvents = useMemo(() => {
    // Use Set for deduplication for better performance
    const eventSet = new Set<string>();

    // Process all prices to get complete list of events
    statusFilteredPrices.forEach((price) => {
      if (price.market) eventSet.add(price.market);
    });

    return Array.from(eventSet).sort();
  }, [statusFilteredPrices]);

  const uniqueMarkets = useMemo(() => {
    const marketSet = new Set<string>();

    // Process all prices to get complete list of markets
    statusFilteredPrices.forEach((price) => {
      if (price.sub_market) marketSet.add(price.sub_market);
    });

    return Array.from(marketSet).sort();
  }, [statusFilteredPrices]);

  const uniqueOutcomes = useMemo(() => {
    const outcomeSet = new Set<string>();

    // Process all prices to get complete list of outcomes
    statusFilteredPrices.forEach((price) => {
      if (price.outcome) outcomeSet.add(price.outcome);
    });

    return Array.from(outcomeSet).sort();
  }, [statusFilteredPrices]);

  // Get unique tags - process all items for a complete list
  const uniqueTags = useMemo(() => {
    const tagSet = new Set<string>();

    statusFilteredPrices.forEach((price) => {
      if (price.tags) {
        price.tags.forEach((tag: string) => tagSet.add(tag.trim()));
      }
    });

    return Array.from(tagSet).sort();
  }, [statusFilteredPrices]);

  // Calculate min and max changes for the slider - optimized
  const changeRangeExtents = useMemo(() => {
    // Skip if no prices are loaded yet
    if (localPrices.length === 0) return { min: -100, max: 100 };

    // Don't calculate for every price to improve performance
    const sampleSize = Math.min(localPrices.length, 100);
    const step = Math.max(1, Math.floor(localPrices.length / sampleSize));

    const validChanges: number[] = [];
    for (let i = 0; i < localPrices.length; i += step) {
      const price = localPrices[i];
      if (typeof price.pct_change_24h === 'number') {
        validChanges.push(price.pct_change_24h);
      }
    }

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
  const handleFavoriteClick = useCallback(
    async (price: any) => {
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

  // Filter prices based on selected filters
  const filteredPrices = useMemo(() => {
    // Quick return if there's no data
    if (statusFilteredPrices.length === 0) return [];

    // Apply text search filter first as it's usually most restrictive
    let filtered = statusFilteredPrices;

    if (searchTags.length > 0) {
      // Group tags by operator
      const andTags: string[] = [];
      const orTags: string[] = [];
      const notTags: string[] = [];

      searchTags.forEach((tag) => {
        if (tag.startsWith('+')) andTags.push(tag.substring(1).trim());
        else if (tag.startsWith('|')) orTags.push(tag.substring(1).trim());
        else if (tag.startsWith('-')) notTags.push(tag.substring(1).trim());
        else andTags.push(tag.trim()); // Default to AND if no operator
      });

      filtered = filtered.filter((price) => {
        // Check AND conditions (all must match)
        const matchesAnd =
          andTags.length === 0 ||
          andTags.every((tag) => {
            const searchText =
              `${price.market || ''} ${price.sub_market || ''} ${price.outcome || ''} ${(price.tags || []).join(' ')}`.toLowerCase();
            return searchText.includes(tag.toLowerCase());
          });

        // Check OR conditions (at least one must match)
        const matchesOr =
          orTags.length === 0 ||
          orTags.some((tag) => {
            const searchText =
              `${price.market || ''} ${price.sub_market || ''} ${price.outcome || ''} ${(price.tags || []).join(' ')}`.toLowerCase();
            return searchText.includes(tag.toLowerCase());
          });

        // Check NOT conditions (none should match)
        const matchesNot =
          notTags.length === 0 ||
          !notTags.some((tag) => {
            const searchText =
              `${price.market || ''} ${price.sub_market || ''} ${price.outcome || ''} ${(price.tags || []).join(' ')}`.toLowerCase();
            return searchText.includes(tag.toLowerCase());
          });

        return matchesAnd && matchesOr && matchesNot;
      });
    }

    // Short-circuit if no results after search
    if (filtered.length === 0) return [];

    // Apply remaining filters only if they're active
    if (selectedEvents.length > 0) {
      filtered = filtered.filter(
        (price) => price.market && selectedEvents.includes(price.market)
      );
    }

    if (selectedMarkets.length > 0) {
      filtered = filtered.filter(
        (price) =>
          price.sub_market && selectedMarkets.includes(price.sub_market)
      );
    }

    if (selectedOutcomes.length > 0) {
      filtered = filtered.filter(
        (price) => price.outcome && selectedOutcomes.includes(price.outcome)
      );
    }

    if (selectedTags.length > 0) {
      filtered = filtered.filter(
        (price) =>
          price.tags &&
          Array.isArray(price.tags) &&
          selectedTags.some((selectedTag) =>
            price.tags.some(
              (tag: string) =>
                selectedTag.toLowerCase() === (tag || '').trim().toLowerCase()
            )
          )
      );
    }

    // Apply numeric range filters
    if (priceRange[0] > 0 || priceRange[1] < 100) {
      filtered = filtered.filter(
        (price) =>
          typeof price.latest_price === 'number' &&
          price.latest_price * 100 >= priceRange[0] &&
          price.latest_price * 100 <= priceRange[1]
      );
    }

    if (changeRange[0] > -100 || changeRange[1] < 100) {
      filtered = filtered.filter(
        (price) =>
          typeof price.pct_change_24h === 'number' &&
          price.pct_change_24h >= changeRange[0] &&
          price.pct_change_24h <= changeRange[1]
      );
    }

    return filtered;
  }, [
    statusFilteredPrices,
    searchTags,
    selectedEvents,
    selectedMarkets,
    selectedOutcomes,
    selectedTags,
    priceRange,
    changeRange
  ]);

  // Process the data to group by sub_market and prepare for display - optimized
  const processedData = useMemo(() => {
    // Return early if there's no data to process
    if (!filteredPrices.length) return [];

    // Use the full filtered dataset without limiting to 1000 records
    const limitedPrices = filteredPrices;

    // First, group by event_id and sub_market to handle cases where the same sub_market
    // appears in different events - use a more efficient approach
    const groupedByEventAndSubMarket = new Map<string, any[]>();

    // Group prices by event_id and sub_market
    limitedPrices.forEach((price) => {
      const key = `${price.event_id}_${price.sub_market}`;
      if (!groupedByEventAndSubMarket.has(key)) {
        groupedByEventAndSubMarket.set(key, []);
      }
      groupedByEventAndSubMarket.get(key)?.push(price);
    });

    // Process each group to create rows
    const rows = Array.from(groupedByEventAndSubMarket.entries()).map(
      ([key, prices]) => {
        // Get only the first two outcomes for binary markets
        // Skip complex sorting and just get the first two
        const price1 = prices[0] || null;
        const price2 = prices.length > 1 ? prices[1] : null;

        // Create a row with all the necessary data
        return {
          subMarket: price1?.sub_market || '',
          event: price1?.market || '',
          event_id: price1?.event_id || '',
          event_icon: price1?.event_icon || '',
          icon: price1?.icon || '',
          status: price1?.status || false,
          startdate: price1?.startdate,
          enddate: price1?.enddate,
          tags: price1?.tags || [],
          outcome1: price1?.outcome || '',
          price1: price1?.latest_price || 0,
          change1: price1?.pct_change_24h || 0,
          outcome2: price2?.outcome || '',
          price2: price2?.latest_price || 0,
          change2: price2?.pct_change_24h || 0,
          // Store the original price objects for reference
          priceObj1: price1,
          priceObj2: price2
        };
      }
    );

    return rows;
  }, [filteredPrices]);

  // Update columns to include date columns
  const columns = useMemo<ColumnDef<any>[]>(() => {
    const cols: ColumnDef<any>[] = [];

    // Event column
    cols.push({
      accessorKey: 'event',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5"
        >
          Event
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 px-0.5 min-w-[200px]">
          {row.original.event_icon && (
            <img
              src={row.original.event_icon}
              alt={row.original.event}
              className="w-4 h-4 rounded-full flex-shrink-0"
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
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5"
        >
          Market
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 px-0.5 min-w-[160px]">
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

    // Status column
    cols.push({
      accessorKey: 'status',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5"
        >
          Status
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <div className="flex items-center px-0.5">
            <span
              className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium ${
                status
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {status ? 'Active' : 'Inactive'}
            </span>
          </div>
        );
      },
      meta: {
        width: '70px'
      }
    });

    // Start Date column
    cols.push({
      accessorKey: 'startdate',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5"
        >
          Start
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const date = row.original.priceObj1?.startdate;
        return (
          <div className="text-xs text-gray-700 px-0.5">
            {date ? new Date(date).toLocaleDateString() : ''}
          </div>
        );
      },
      meta: {
        width: '70px'
      }
    });

    // End Date column
    cols.push({
      accessorKey: 'enddate',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5"
        >
          End
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const date = row.original.priceObj1?.enddate;
        return (
          <div className="text-xs text-gray-700 px-0.5">
            {date ? new Date(date).toLocaleDateString() : ''}
          </div>
        );
      },
      meta: {
        width: '70px'
      }
    });

    // Tags column
    cols.push({
      accessorKey: 'tags',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5"
          >
            Tags
            <ArrowUpDown className="ml-1 h-3 w-3" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const tags = row.original.priceObj1?.tags || [];
        const [showAllTags, setShowAllTags] = React.useState(false);

        if (!tags || tags.length === 0)
          return <div className="text-sm text-gray-500"></div>;

        // Sort tags alphabetically
        const sortedTags = [...tags].sort((a, b) => a.localeCompare(b));
        const displayTags = showAllTags ? sortedTags : sortedTags.slice(0, 1);
        const remainingCount = tags.length - 1;

        return (
          <div className="flex flex-wrap gap-0.5 items-center px-0.5">
            {displayTags.map((tag, index) => (
              <a
                key={index}
                href={`/tags/${encodeURIComponent(tag)}`}
                className="px-1.5 py-0.5 text-xs rounded-full bg-[#1652f0]/10 text-[#1652f0] hover:bg-[#1652f0]/20 transition-colors whitespace-nowrap"
              >
                {tag}
              </a>
            ))}
            {remainingCount > 0 && (
              <button
                onClick={() => setShowAllTags(!showAllTags)}
                className="px-1.5 py-0.5 text-xs rounded-full bg-[#1652f0]/5 text-[#1652f0]/90 hover:bg-[#1652f0]/10 transition-colors"
              >
                {showAllTags ? '-' : `+${remainingCount}`}
              </button>
            )}
          </div>
        );
      },
      meta: {
        width: '90px'
      }
    });

    // Outcome 1
    cols.push({
      accessorKey: 'outcome1',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5"
        >
          Outcome
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const priceObj = row.original.priceObj1;

        if (!priceObj) {
          return (
            <div className="flex items-center gap-1 px-0.5">
              <div className="text-xs text-gray-700">
                {row.original.outcome1}
              </div>
            </div>
          );
        }

        const currentPrice = localPrices.find(
          (p) => p.token_id === priceObj.token_id
        );
        const isFavorite = currentPrice?.isFavorite || false;
        const isLoading = favoritingPriceIds.has(priceObj.token_id);

        return (
          <div className="flex items-center gap-1 px-0.5">
            <div className="text-xs text-gray-700">{row.original.outcome1}</div>
            <button
              onClick={() => handleFavoriteClick(priceObj)}
              disabled={isLoading}
              className="p-0.5 hover:bg-gray-100 rounded-full disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isFavorite ? (
                <StarIcon className="h-4 w-4 text-yellow-400 fill-yellow-400" />
              ) : (
                <StarIcon className="h-4 w-4 text-gray-300" />
              )}
            </button>
          </div>
        );
      }
    });

    // Price columns style updates
    const priceColumnStyle =
      'px-0.5 text-xs text-gray-700 tabular-nums whitespace-nowrap';
    const priceHeaderStyle =
      'font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5';

    // Price 1
    cols.push({
      accessorKey: 'price1',
      header: ({ column }) => (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={priceHeaderStyle}
        >
          Price
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const price = row.original.price1;
        return (
          <div className={priceColumnStyle}>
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
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5"
        >
          24h
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const change = row.original.change1;
        const color =
          change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : '';
        return (
          <div className={`text-xs ${color} tabular-nums px-0.5`}>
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
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5"
        >
          Outcome
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const priceObj = row.original.priceObj2;

        if (!priceObj) {
          return (
            <div className="flex items-center gap-1 px-0.5">
              <div className="text-xs text-gray-700">
                {row.original.outcome2}
              </div>
            </div>
          );
        }

        const currentPrice = localPrices.find(
          (p) => p.token_id === priceObj.token_id
        );
        const isFavorite = currentPrice?.isFavorite || false;
        const isLoading = favoritingPriceIds.has(priceObj.token_id);

        return (
          <div className="flex items-center gap-1 px-0.5">
            <div className="text-xs text-gray-700">{row.original.outcome2}</div>
            <button
              onClick={() => handleFavoriteClick(priceObj)}
              disabled={isLoading}
              className="p-0.5 hover:bg-gray-100 rounded-full disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isFavorite ? (
                <StarIcon className="h-4 w-4 text-yellow-400 fill-yellow-400" />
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
          className={priceHeaderStyle}
        >
          Price
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const price = row.original.price2;
        return (
          <div className={priceColumnStyle}>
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
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0.5"
        >
          24h
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const change = row.original.change2;
        const color =
          change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : '';
        return (
          <div className={`text-xs ${color} tabular-nums px-0.5`}>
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
      <div className="relative min-h-[calc(100vh-8rem)]">
        {/* Sidebar */}
        <TerminalSidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          selectedEvents={selectedEvents}
          setSelectedEvents={setSelectedEvents}
          selectedMarkets={selectedMarkets}
          setSelectedMarkets={setSelectedMarkets}
          selectedOutcomes={selectedOutcomes}
          setSelectedOutcomes={setSelectedOutcomes}
          selectedTags={selectedTags}
          setSelectedTags={setSelectedTags}
          uniqueTags={uniqueTags}
          priceRange={priceRange}
          setPriceRange={setPriceRange}
          changeRange={changeRange}
          setChangeRange={setChangeRange}
          uniqueEvents={uniqueEvents}
          uniqueMarkets={uniqueMarkets}
          uniqueOutcomes={uniqueOutcomes}
          priceRangeExtents={priceRangeExtents}
          changeRangeExtents={changeRangeExtents}
          searchTags={searchTags}
          setSearchTags={setSearchTags}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          startDateRange={startDateRange}
          setStartDateRange={setStartDateRange}
          endDateRange={endDateRange}
          setEndDateRange={setEndDateRange}
        />

        {/* Main content */}
        <div
          className={`transition-all duration-300 ease-in-out ${
            isSidebarOpen ? 'ml-96' : 'ml-0'
          }`}
        >
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col space-y-6">
              {/* Header */}
              <div className={isSidebarOpen ? '' : 'ml-8'}>
                <h1 className="text-3xl font-bold text-gray-900">
                  Price Terminal
                </h1>
                <p className="text-gray-600 mt-2">
                  Filter, search, and sort through all Polymarket prediction
                  market prices.
                </p>
              </div>

              {/* Table */}
              <div>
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
            </div>
          </div>
        </div>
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

export { TerminalPriceTable };
