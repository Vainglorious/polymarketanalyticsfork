'use client';

import React, { useState, useEffect } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '@/components/ui/CombinedMarkets/DashboardColumns';
import StatusFilter from '@/components/ui/CombinedMarkets/StatusFilter';
import SourceFilter from '@/components/ui/CombinedMarkets/SourceFilter';
import TagsInput from '@/components/ui/Search/TagsInput';
import { useRouter, useSearchParams } from 'next/navigation';
import { usePolymarketData } from '@/context/DataContext';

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
}

export function Dashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { combinedMarketsQuery } = usePolymarketData();

  const [sorting, setSorting] = useState<SortingState>(() => {
    const sortParam = searchParams.get('sort');
    return sortParam
      ? JSON.parse(sortParam)
      : [{ id: 'event_title', desc: false }];
  });

  // Use search tags instead of a single query
  const [searchTags, setSearchTags] = useState<string[]>(() => {
    const query = searchParams.get('q');
    // Preserve the operators in the URL
    return query ? query.split(',').filter(Boolean) : [];
  });

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(
    searchParams.get('statusFilter')?.split(',').filter(Boolean) || ['Active']
  );
  const [selectedSources, setSelectedSources] = useState<string[]>(
    searchParams.get('sources')?.split(',').filter(Boolean) || []
  );
  const [pageSize, setPageSize] = useState(50);

  // Update the URL when search tags change
  useEffect(() => {
    // Only update after initial render to avoid clearing URL on mount
    const searchQuery = searchTags.join(',');

    // Create new URLSearchParams object
    const params = new URLSearchParams(searchParams);

    // Update or remove the 'q' parameter
    if (searchQuery) {
      params.set('q', searchQuery);
    } else {
      params.delete('q');
    }

    // Update the URL without refreshing the page
    router.push(`?${params.toString()}`, { scroll: false });
  }, [searchTags, router, searchParams]);

  // Use the combinedMarketsQuery from DataContext
  const { data: marketData = [], isLoading } = combinedMarketsQuery(
    searchTags.length > 0 ? searchTags.join(',') : undefined,
    selectedStatuses.length > 0 ? selectedStatuses : undefined,
    selectedSources.length > 0 ? selectedSources : undefined
  );

  // Get all unique sources for filtering
  const allSources = React.useMemo(() => {
    const sourceSet = new Set<string>();
    marketData.forEach((market: CombinedMarketData) => {
      if (market.source) {
        sourceSet.add(market.source);
      }
    });
    // Custom sort to prioritize Polymarket above Kalshi
    return Array.from(sourceSet).sort((a, b) => {
      if (a.toLowerCase() === 'polymarket') return -1;
      if (b.toLowerCase() === 'polymarket') return 1;
      if (a.toLowerCase() === 'kalshi') return -1;
      if (b.toLowerCase() === 'kalshi') return 1;
      return a.localeCompare(b);
    });
  }, [marketData]);

  // Get all unique statuses for filtering
  const allStatuses = React.useMemo(() => {
    const statusSet = new Set<string>();
    marketData.forEach((market: CombinedMarketData) => {
      if (market.market_status) {
        statusSet.add(market.market_status);
      }
    });
    return Array.from(statusSet).sort();
  }, [marketData]);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
      <div>
        <div className="mb-6">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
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
            <div>
              <SourceFilter
                sources={allSources}
                selectedSources={selectedSources}
                onSelect={setSelectedSources}
                className="w-full"
              />
            </div>
            <div>
              <StatusFilter
                selectedStatuses={selectedStatuses}
                onSelect={setSelectedStatuses}
                availableStatuses={allStatuses}
                className="w-full"
              />
            </div>
          </div>
        </div>

        <div>
          <DataTable
            columns={DashboardColumns()}
            data={marketData}
            sorting={sorting}
            onSortingChange={setSorting}
            pageSize={pageSize}
            isLoading={isLoading}
            onPageSizeChange={setPageSize}
          />
          <p className="mt-6 text-xs text-gray-500 italic">
            Note: Data is updated hourly.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
