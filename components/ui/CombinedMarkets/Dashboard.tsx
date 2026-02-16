'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { SortingState, ExpandedState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '@/components/ui/CombinedMarkets/DashboardColumns';
import SourceFilter from '@/components/ui/CombinedMarkets/SourceFilter';
import StatusFilter from '@/components/ui/CombinedMarkets/StatusFilter';
import { MetricCards } from '@/components/ui/CombinedMarkets/MetricCards';
import TagsInput from '@/components/ui/Search/TagsInput';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { usePolymarketData } from '@/context/DataContext';
import { Loader2, FilterX } from 'lucide-react';
import { usePrivy } from '@privy-io/react-auth';
import { Button } from '@/components/ui/button';

interface CombinedMarketData {
  event_id: string;
  market_id: string;
  event_title: string;
  market_title: string;
  event_start_date: string;
  event_end_date: string;
  market_status: string;
  outcome_1_title: string;
  outcome_2_title: string;
  outcome_1_price: number;
  outcome_2_price: number;
  event_tags: string[];
  event_icon: string;
  event_slug: string;
  source: string;
  market_volume: number;
  market_open_interest: number;
  event_description: string;
}

interface MarketMetrics {
  source: string;
  market_count: number;
  market_open_interest: number;
  market_volume: number;
}

interface MarketMetricsResponse {
  data: MarketMetrics[];
  timestamp: number;
  cacheBuster: string;
  fetchTime: string;
}

export function Dashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { combinedMarketsQuery } = usePolymarketData();
  const { authenticated, login } = usePrivy();

  //pagenation for markets states
  const [serverPage, setServerPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const SERVER_PAGE_SIZE = 100;

  // Direct API call for market metrics to avoid caching issues
  const [marketMetricsData, setMarketMetricsData] =
    useState<MarketMetricsResponse | null>(null);
  const [metricsLoading, setMetricsLoading] = useState(true);

  // Fetch market metrics directly with cache busting
  const fetchMarketMetricsDirect = async () => {
    try {
      setMetricsLoading(true);
      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(7);

      const response = await fetch(`/api/market-metrics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          'X-Timestamp': timestamp.toString(),
          'X-Random': randomId
        },
        body: JSON.stringify({
          timestamp,
          cacheBuster: randomId,
          requestId: `${timestamp}-${randomId}`
        }),
        cache: 'no-store'
      });

      if (!response.ok) {
        throw new Error('Failed to fetch market metrics');
      }

      const data = await response.json();
      // console.log(
      //   'Fresh market metrics data:',
      //   data.timestamp,
      //   data.cacheBuster
      // );
      setMarketMetricsData(data);
    } catch (error) {
      console.error('Error fetching market metrics:', error);
      setMarketMetricsData(null);
    } finally {
      setMetricsLoading(false);
    }
  };

  // Fetch metrics on component mount and when pathname changes
  useEffect(() => {
    // console.log(
    //   'Dashboard: Fetching market metrics on mount/pathname change',
    //   pathname
    // );
    fetchMarketMetricsDirect();
  }, [pathname]);

  // Debug logging
  // useEffect(() => {
  //   console.log('Dashboard: Component rendered', {
  //     pathname,
  //     hasMetricsData: !!marketMetricsData,
  //     metricsLoading,
  //     timestamp: marketMetricsData?.timestamp
  //   });
  // });

  // Memoize the columns to prevent unnecessary re-renders
  const columns = React.useMemo(() => DashboardColumns(), []);

  const [sorting, setSorting] = useState<SortingState>(() => {
    return [{ id: 'market_open_interest', desc: true }];
  });

  const [expanded, setExpanded] = useState<ExpandedState>({});

  const [searchTags, setSearchTags] = useState<string[]>(() => {
    const query = searchParams.get('q');
    return query ? query.split(',').filter(Boolean) : [];
  });

  const [selectedSources, setSelectedSources] = useState<string[]>(() => {
    return [];
  });

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(() => {
    const status = searchParams.get('marketStatus');
    return status ? status.split(',').filter(Boolean) : ['Active'];
  });

  const [pageSize, setPageSize] = useState(() => {
    return 100;
  });

  // Update URL when filters change
  useEffect(() => {
    // Create a reference object for the current search params
    const currentParams = Object.fromEntries(searchParams.entries());

    // Create new parameters
    const params = new URLSearchParams();

    const searchQuery = searchTags.join(',');
    if (searchQuery) {
      params.set('q', searchQuery);
    }

    const sourcesFilter = selectedSources.join(',');
    if (sourcesFilter) {
      params.set('sources', sourcesFilter);
    }

    const statusesFilter = selectedStatuses.join(',');
    if (statusesFilter) {
      params.set('marketStatus', statusesFilter);
    }

    if (
      sorting.length > 0 &&
      JSON.stringify(sorting) !==
        JSON.stringify([{ id: 'market_open_interest', desc: true }])
    ) {
      params.set('sort', JSON.stringify(sorting));
    }

    // Only update URL if parameters have actually changed
    const newParams = Object.fromEntries(params.entries());
    if (JSON.stringify(currentParams) !== JSON.stringify(newParams)) {
      router.push(
        `${pathname}${params.toString() ? '?' + params.toString() : ''}`,
        {
          scroll: false
        }
      );
    }
  }, [
    searchTags,
    selectedSources,
    selectedStatuses,
    sorting,
    router,
    pathname
  ]);

  // Replace the existing combinedMarketsQuery call with this:
  const {
    data: combinedResult,
    isLoading: marketDataLoading,
  } = combinedMarketsQuery(
    searchTags.length > 0 ? searchTags.join(',') : undefined,
    selectedStatuses.length > 0 ? selectedStatuses : undefined,
    selectedSources.length > 0 ? selectedSources : undefined,
    serverPage,
    SERVER_PAGE_SIZE,
    sorting.length > 0 ? sorting[0].id : 'market_open_interest',
    sorting.length > 0 ? (sorting[0].desc ? 'DESC' : 'ASC') : 'DESC'
  );

  const fetchedMarketData = combinedResult?.data || [];

  useEffect(() => {
    if (combinedResult) {
      setTotalResults(combinedResult.total || 0);
      setTotalPages(combinedResult.totalPages || 1);
    }
  }, [combinedResult]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setServerPage(1);
  }, [searchTags, selectedSources, selectedStatuses, sorting]);

  // Since search is now handled at the database level, we can use the fetched data directly
  // The API already handles the operator logic (+, |, -) and searches across all relevant fields
  const clientFilteredMarketData = fetchedMarketData;

  // Group data by event_title for expandable rows
  const groupedData = useMemo(() => {
    if (clientFilteredMarketData.length === 0) {
      return [];
    }

    const eventsMap = new Map<string, CombinedMarketData[]>();

    clientFilteredMarketData.forEach((market: CombinedMarketData) => {
      // Normalize event_title for grouping to handle slight variations
      const normalizedTitle = market.event_title
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .replace(/[^\w\s]/g, '') // Remove punctuation for grouping
        .trim();

      const key = normalizedTitle; // Group by normalized event_title
      if (!eventsMap.has(key)) {
        eventsMap.set(key, []);
      }
      eventsMap.get(key)!.push(market);
    });

    return Array.from(eventsMap.entries()).map(
      ([normalizedTitle, marketsGroup]: [string, CombinedMarketData[]]) => {
        const representativeMarket = marketsGroup[0];
        const displayTitle = representativeMarket.event_title; // Use original title for display

        // Sort markets within the group by outcome_1_price in descending order
        const sortedMarketsGroup = [...marketsGroup].sort((a, b) => {
          const priceA = a.outcome_1_price ?? -Infinity; // Default null/undefined to -Infinity for sorting
          const priceB = b.outcome_1_price ?? -Infinity; // Default null/undefined to -Infinity for sorting
          return priceB - priceA; // For descending order
        });

        return {
          ...representativeMarket, // Spread first market's data for the group row
          event_id: representativeMarket.event_id + '_group', // Ensure unique ID for group row
          market_id: representativeMarket.market_id + '_group_market', // Ensure unique ID for group row if needed by columns
          market_title: displayTitle, // Explicitly set the group's title
          source:
            marketsGroup.length > 0
              ? marketsGroup.every((m) => m.source === marketsGroup[0].source)
                ? marketsGroup[0].source
                : 'Mixed'
              : 'N/A',
          market_status: '', // Clear market-specific status for group row
          outcome_1_price: NaN, // Clear market-specific price for group row
          outcome_2_price: NaN, // Clear market-specific price for group row
          market_volume: marketsGroup.reduce(
            (acc, m: CombinedMarketData) => acc + (m.market_volume || 0),
            0
          ),
          market_open_interest: marketsGroup.reduce(
            (acc, m: CombinedMarketData) => acc + (m.market_open_interest || 0),
            0
          ),
          subRows: sortedMarketsGroup, // Use the sorted markets for subRows
          isGroupRow: true
        };
      }
    );
  }, [clientFilteredMarketData]);

  // Get all unique sources for filtering from the client-filtered data
  const allSources = React.useMemo(() => {
    // Hardcoded sources instead of dynamic
    return ['Polymarket', 'Kalshi', 'Limitless'];
  }, []);

  // Get all unique statuses for filtering from the client-filtered data
  const allStatuses = React.useMemo(() => {
    // Hardcoded statuses instead of dynamic
    return ['Active', 'Closed'];
  }, []);

  return (
    <section className="w-full max-w-7xl">
      <div>
        <h2 className="text-2xl font-display text-gray-800 border-b pb-2 border-gray-200 mb-6 -mt-2">
          Active Markets
        </h2>
        {/* Aggregate Metrics Charts */}
        <MetricCards data={marketMetricsData} isLoading={metricsLoading} />

        <div className="mb-6">
          <h2 className="text-2xl font-display text-gray-800 border-b pb-2 border-gray-200 mb-4 mt-8">
            All Markets
          </h2>
          <div className="flex-1 grid grid-cols-1 md:grid-cols-8 gap-4">
            <div className="md:col-span-4">
              <TagsInput
                tags={searchTags}
                onTagsChange={setSearchTags}
                placeholder="Search terms..."
                className="w-full"
              />
              <div className="mt-2 text-xs text-gray-500">
                Click on a search term to cycle through AND (+), OR (|), NOT (-)
                operators.
              </div>
            </div>
            <div className="md:col-span-2">
              <StatusFilter
                selectedStatuses={selectedStatuses}
                onSelect={setSelectedStatuses}
                availableStatuses={allStatuses}
                className="w-full"
              />
            </div>
            <div className="md:col-span-2">
              <SourceFilter
                sources={allSources}
                selectedSources={selectedSources}
                onSelect={setSelectedSources}
                className="w-full"
              />
            </div>
          </div>
        </div>

        <div>
          <DataTable
            columns={columns}
            data={groupedData}
            sorting={sorting}
            onSortingChange={setSorting}
            pageSize={pageSize}
            isLoading={marketDataLoading}
            onPageSizeChange={setPageSize}
            expanded={expanded}
            onExpandedChange={setExpanded}
            getSubRows={(originalRow: any) => originalRow.subRows}
          />
          {/* Server-side pagination controls */}
          <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
            <div>
              Showing {((serverPage - 1) * SERVER_PAGE_SIZE) + 1}–{Math.min(serverPage * SERVER_PAGE_SIZE, totalResults)} of {totalResults.toLocaleString()} markets
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setServerPage((p) => Math.max(1, p - 1))}
                disabled={serverPage <= 1 || marketDataLoading}
              >
                Previous
              </Button>
              <span className="px-2">
                Page {serverPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setServerPage((p) => Math.min(totalPages, p + 1))}
                disabled={serverPage >= totalPages || marketDataLoading}
              >
                Next
              </Button>
            </div>
          </div>
          <p className="mt-6 text-xs text-gray-500 italic">
            Note: Data is updated hourly. Market table limit is 100,000.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
