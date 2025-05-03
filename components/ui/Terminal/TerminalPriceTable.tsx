'use client';

import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef
} from 'react';
import { usePolymarketData } from '@/context/DataContext';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { SortingState, PaginationState } from '@tanstack/react-table';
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

// Define a type for the data structure used in the table and filters
interface TerminalPriceRow {
  token_id: string;
  event_id: string;
  icon: string;
  event_icon: string;
  slug: string;
  market: string;
  sub_market: string;
  outcome: string;
  status: boolean;
  latest_price: number;
  pct_change_24h: number;
  enddate: string; // Should be ISO string or Date
  startdate: string; // Should be ISO string or Date
  tags: string[];
  isFavorite?: boolean; // Optional favorite status
}

// Define type for applied filters matching API expectation
interface AppliedFilters {
  selectedEvents?: string[];
  selectedMarkets?: string[];
  selectedOutcomes?: string[];
  selectedStatus?: 'all' | 'active' | 'inactive';
  searchTags?: string[];
  selectedTags?: string[];
  priceRange?: [number, number];
  changeRange?: [number, number];
  startDateRange?: [string | null, string | null];
  endDateRange?: [string | null, string | null];
}

function TerminalPriceTable() {
  const {
    marketsTerminalQuery,
    updateFavorite,
    terminalFilterOptionsQuery,
    availableTraderTagsQuery
  } = usePolymarketData();

  // --- State Management ---
  const [showDialog, setShowDialog] = useState(false);
  const { authenticated, login } = usePrivy();

  // Sidebar Filters State (user selections)
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([]);
  const [selectedOutcomes, setSelectedOutcomes] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('active');
  const [searchTags, setSearchTags] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);
  const [changeRange, setChangeRange] = useState<[number, number]>([-100, 500]);
  const [startDateRange, setStartDateRange] = useState<
    [Date | null, Date | null]
  >([null, null]);
  const [endDateRange, setEndDateRange] = useState<[Date | null, Date | null]>([
    null,
    null
  ]);

  // Table State
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'change1', desc: true }
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 50
  });

  // Applied Filters State (filters sent to API)
  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>(() => ({
    selectedStatus: 'active', // Initial default applied filter
    priceRange: [0, 100],
    changeRange: [-100, 500]
  }));

  // --- Data Fetching ---
  // Fetch filter options for sidebar
  const { data: filterOptionsData } = terminalFilterOptionsQuery(true);
  const { data: tagsData } = availableTraderTagsQuery(true);

  // Prepare API params based on applied filters, sorting, and pagination
  const apiParams = useMemo(() => {
    const offset = pagination.pageIndex * pagination.pageSize;
    // Convert Date objects to ISO strings for API
    const formatRange = (range: [Date | null, Date | null]) =>
      range.map((d) => d?.toISOString().split('T')[0] || null) as [
        string | null,
        string | null
      ];

    return {
      ...appliedFilters,
      startDateRange: appliedFilters.startDateRange
        ? formatRange(
            appliedFilters.startDateRange as [Date | null, Date | null]
          )
        : undefined,
      endDateRange: appliedFilters.endDateRange
        ? formatRange(appliedFilters.endDateRange as [Date | null, Date | null])
        : undefined,
      limit: pagination.pageSize,
      offset,
      sorting
    };
  }, [appliedFilters, pagination, sorting]);

  // Fetch main table data based on apiParams
  const {
    data: terminalApiResponse,
    refetch,
    isFetching,
    isRefetching // Use isRefetching for subsequent loads
  } = marketsTerminalQuery(apiParams);

  const terminalData = useMemo(
    () => terminalApiResponse?.data || [],
    [terminalApiResponse]
  );
  const totalCount = useMemo(
    () => terminalApiResponse?.totalCount || 0,
    [terminalApiResponse]
  );
  const pageCount = Math.ceil(totalCount / pagination.pageSize);

  // --- Derived State & Memos ---
  // Extract unique options for filters from fetched data
  const uniqueEvents = useMemo(
    () => filterOptionsData?.data?.uniqueEvents || [],
    [filterOptionsData]
  );
  const uniqueMarkets = useMemo(
    () => filterOptionsData?.data?.uniqueMarkets || [],
    [filterOptionsData]
  );
  const uniqueOutcomes = useMemo(
    () => filterOptionsData?.data?.uniqueOutcomes || [],
    [filterOptionsData]
  );
  const uniqueTags = useMemo(
    () => tagsData?.data?.map((t: { tag: string }) => t.tag).sort() || [],
    [tagsData]
  );

  // Use local state for prices ONLY for optimistic updates (favoriting)
  const [localPrices, setLocalPrices] = useState<TerminalPriceRow[]>([]);
  useEffect(() => {
    // Sync localPrices when terminalData changes (after fetch/refetch)
    setLocalPrices(terminalData);
  }, [terminalData]);

  // --- Callbacks ---
  // Handle applying filters from the sidebar
  const handleApplyFilters = useCallback(() => {
    // Helper to format date range for API
    const formatRangeForApi = (range: [Date | null, Date | null]) =>
      range.map((d) => d?.toISOString().split('T')[0] || null) as [
        string | null,
        string | null
      ];

    setAppliedFilters({
      selectedEvents: selectedEvents.length > 0 ? selectedEvents : undefined,
      selectedMarkets: selectedMarkets.length > 0 ? selectedMarkets : undefined,
      selectedOutcomes:
        selectedOutcomes.length > 0 ? selectedOutcomes : undefined,
      selectedStatus: selectedStatus as AppliedFilters['selectedStatus'], // Cast type
      searchTags: searchTags.length > 0 ? searchTags : undefined,
      selectedTags: selectedTags.length > 0 ? selectedTags : undefined,
      priceRange,
      changeRange,
      startDateRange: formatRangeForApi(startDateRange), // Format dates here
      endDateRange: formatRangeForApi(endDateRange) // Format dates here
    });
    setPagination((prev) => ({ ...prev, pageIndex: 0 })); // Reset to first page
    // refetch() will be triggered automatically by react-query due to apiParams changing
  }, [
    selectedEvents,
    selectedMarkets,
    selectedOutcomes,
    selectedStatus,
    searchTags,
    selectedTags,
    priceRange,
    changeRange,
    startDateRange,
    endDateRange
  ]);

  // Handle clearing all filters
  const handleClearFilters = useCallback(() => {
    setSelectedEvents([]);
    setSelectedMarkets([]);
    setSelectedOutcomes([]);
    setSelectedStatus('active');
    setSearchTags([]);
    setSelectedTags([]);
    setPriceRange([0, 100]);
    setChangeRange([-100, 500]);
    setStartDateRange([null, null]);
    setEndDateRange([null, null]);

    // Also apply the cleared filters
    setAppliedFilters({
      selectedStatus: 'active',
      priceRange: [0, 100],
      changeRange: [-100, 500]
    });
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  // Sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth < 768;
      setIsSidebarOpen(!isMobile);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Track which prices are being favorited
  const [favoritingPriceIds, setFavoritingPriceIds] = useState<Set<string>>(
    new Set()
  );

  // Function to handle favoriting an outcome
  const handleFavoriteClick = useCallback(
    async (price: TerminalPriceRow) => {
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

      setFavoritingPriceIds((prev) => new Set(prev).add(price.token_id));

      // Optimistically update local state first
      setLocalPrices((prevPrices) =>
        prevPrices.map((p) =>
          p.token_id === price.token_id
            ? { ...p, isFavorite: !p.isFavorite }
            : p
        )
      );

      try {
        await updateFavorite({
          priceId: price.token_id,
          isFavorite: !price.isFavorite
        });
        // No need to refetch the whole table on favorite
      } catch (error) {
        console.error('Error updating favorite:', error);
        toast({
          title: 'Error',
          description: 'Failed to update favorite',
          variant: 'destructive',
          duration: 3000
        });
        // Rollback optimistic update on error
        setLocalPrices((prevPrices) =>
          prevPrices.map((p) =>
            p.token_id === price.token_id
              ? { ...p, isFavorite: !p.isFavorite } // Toggle back
              : p
          )
        );
      } finally {
        setFavoritingPriceIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(price.token_id);
          return newSet;
        });
      }
    },
    [authenticated, updateFavorite, setShowDialog]
  );

  // Process data for display (grouping binary markets) - Now uses localPrices for optimistic UI
  const processedData = useMemo(() => {
    if (!localPrices.length) return [];

    const groupedByEventAndSubMarket = new Map<string, TerminalPriceRow[]>();

    localPrices.forEach((price: TerminalPriceRow) => {
      const key = `${price.event_id}_${price.sub_market}`;
      if (!groupedByEventAndSubMarket.has(key)) {
        groupedByEventAndSubMarket.set(key, []);
      }
      groupedByEventAndSubMarket.get(key)?.push(price);
    });

    const rows = Array.from(groupedByEventAndSubMarket.entries()).map(
      ([key, prices]) => {
        const price1 = prices[0] || null;
        const price2 = prices.length > 1 ? prices[1] : null;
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
          priceObj1: price1,
          priceObj2: price2
        };
      }
    );
    return rows;
  }, [localPrices]); // Depends on localPrices for optimistic updates

  // Columns definition (remains largely the same, but relies on processedData)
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
        const dateStr = row.original.startdate; // Use string date from API
        return (
          <div className="text-xs text-gray-700 px-0.5">
            {dateStr ? new Date(dateStr).toLocaleDateString() : ''}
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
        const dateStr = row.original.enddate; // Use string date from API
        return (
          <div className="text-xs text-gray-700 px-0.5">
            {dateStr ? new Date(dateStr).toLocaleDateString() : ''}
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
        const priceObj = row.original.priceObj1 as TerminalPriceRow | null;
        if (!priceObj) {
          return (
            <div className="flex items-center gap-1 px-0.5">
              <div className="text-xs text-gray-700">
                {row.original.outcome1}
              </div>
            </div>
          );
        }

        const isFavorite = priceObj.isFavorite || false;
        const isLoading = favoritingPriceIds.has(priceObj.token_id);

        return (
          <div className="flex items-center gap-1 px-0.5">
            <div className="text-xs text-gray-700">{priceObj.outcome}</div>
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
        const priceObj = row.original.priceObj2 as TerminalPriceRow | null;
        if (!priceObj) {
          return (
            <div className="flex items-center gap-1 px-0.5">
              <div className="text-xs text-gray-700">
                {row.original.outcome2}
              </div>
            </div>
          );
        }

        const isFavorite = priceObj.isFavorite || false;
        const isLoading = favoritingPriceIds.has(priceObj.token_id);

        return (
          <div className="flex items-center gap-1 px-0.5">
            <div className="text-xs text-gray-700">{priceObj.outcome}</div>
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
  }, [favoritingPriceIds, handleFavoriteClick, localPrices]); // Depends on localPrices for optimistic favorite updates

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
          searchTags={searchTags}
          setSearchTags={setSearchTags}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          startDateRange={startDateRange}
          setStartDateRange={setStartDateRange}
          endDateRange={endDateRange}
          setEndDateRange={setEndDateRange}
          onApplyFilters={handleApplyFilters}
          onClearFilters={handleClearFilters}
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
                <h1 className="text-3xl font-bold text-gray-900 -mt-2">
                  Price Terminal
                </h1>
              </div>

              {/* Table */}
              <div>
                <DataTable
                  columns={columns}
                  data={processedData}
                  sorting={sorting}
                  onSortingChange={setSorting}
                  manualPagination={true}
                  pageCount={pageCount}
                  pagination={pagination}
                  onPaginationChange={setPagination}
                  pageSize={pagination.pageSize}
                  onPageSizeChange={(size) =>
                    setPagination((prev) => ({ ...prev, pageSize: size }))
                  }
                  isLoading={isFetching || isRefetching}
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
