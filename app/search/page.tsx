'use client';

import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns as TraderColumns } from '@/components/ui/Traders/DashboardColumns';
import { DashboardColumns as TagColumns } from '@/components/ui/Tags/DashboardColumns';
import { CreatorColumns } from '@/components/ui/Creators/DashboardColumns';
import { DashboardColumns as CombinedMarketColumns } from '@/components/ui/CombinedMarkets/DashboardColumns';
import { usePolymarketData } from '@/context/DataContext';
import { SortingState, ExpandedState } from '@tanstack/react-table';
import { Loader2 } from 'lucide-react';
import { CreatorData } from '@/utils/types';
import { cn } from '@/utils/cn';

// Define the new tag data structure - Updated to include event_count
interface AvailableTagWithCount {
  tag: string;
  event_count: number;
}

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

// Create a separate component that uses useSearchParams
function SearchPageContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const [activeTab, setActiveTab] = useState('markets');

  // Add state for filtered market count
  const [filteredMarketCount, setFilteredMarketCount] = useState(0);

  // Combined Markets state
  const [combinedMarketSorting, setCombinedMarketSorting] =
    useState<SortingState>([{ id: 'market_open_interest', desc: true }]);
  const [combinedMarketExpanded, setCombinedMarketExpanded] =
    useState<ExpandedState>({});

  // Trader state
  const [traderSorting, setTraderSorting] = useState<SortingState>([
    { id: 'overall_gain', desc: true }
  ]);

  // Creator state
  const [creatorSorting, setCreatorSorting] = useState<SortingState>([
    { id: 'total_volume', desc: true }
  ]);

  const {
    combinedMarketsQuery,
    traderPnlQuery,
    availableTagsQuery,
    creatorDataQuery
  } = usePolymarketData();

  // Fetch data for CombinedMarkets using combinedMarketsQuery
  const {
    data: combinedResult,
    isLoading: isLoadingCombinedMarkets
  } = combinedMarketsQuery(
    query || undefined,
    undefined,
    undefined
  );

  const fetchedCombinedMarketData = combinedResult?.data || [];

  const { data: traderResult = {}, isLoading: isLoadingTraders } = traderPnlQuery(
    query,
    traderSorting[0]
  );
  const traderData = (traderResult as any)?.data || [];
  
  const tagQueryResult = availableTagsQuery(true);
  const availableTagsData = (tagQueryResult.data ||
    []) as AvailableTagWithCount[];
  const isLoadingTags = tagQueryResult.isLoading;

  const creatorQueryResult = creatorDataQuery(true);
  const allCreatorData = creatorQueryResult.data || [];
  const isLoadingCreators = creatorQueryResult.isLoading;

  // Group combined market data by event_title for expandable rows
  const groupedCombinedMarketData = useMemo(() => {
    if (fetchedCombinedMarketData.length === 0) {
      return [];
    }

    const eventsMap = new Map<string, CombinedMarketData[]>();

    fetchedCombinedMarketData.forEach((market: CombinedMarketData) => {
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

    const grouped = Array.from(eventsMap.entries()).map(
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

    // Update filtered market count
    setFilteredMarketCount(grouped.length);
    return grouped;
  }, [fetchedCombinedMarketData]);

  // Memoize the columns to prevent unnecessary re-renders
  const combinedMarketColumns = React.useMemo(
    () => CombinedMarketColumns(),
    []
  );

  // Filter tag data based on search query - update logic for new structure
  const filteredTagData = React.useMemo(() => {
    if (!query) return availableTagsData;
    const lowerCaseQuery = query.toLowerCase();
    // Ensure filter works with the updated type
    return availableTagsData.filter((tagItem: AvailableTagWithCount) =>
      tagItem.tag.toLowerCase().includes(lowerCaseQuery)
    );
  }, [availableTagsData, query]);

  // Filter creator data based on search query
  const filteredCreatorData = React.useMemo(() => {
    return (allCreatorData as CreatorData[]).filter((creator: CreatorData) =>
      creator.creator_name.toLowerCase().includes(query.toLowerCase())
    );
  }, [allCreatorData, query]);

  // Effect to default to markets tab when a new search query is entered
  useEffect(() => {
    if (query.length >= 2) {
      setActiveTab('markets');
    }
  }, [query]);

  if (query.length < 2) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold mb-4">Search</h1>
          <p className="text-gray-600">
            Please enter at least 2 characters to search.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2 text-black">
          Search Results for "{query}"
        </h1>
        <p className="text-gray-600">
          Found {filteredMarketCount} markets, {traderData.length} traders,{' '}
          {filteredTagData.length} tags, and {filteredCreatorData.length}{' '}
          creators
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Search includes market titles, trader names, trader IDs, tags, and
          creators
        </p>
      </div>

      <Tabs
        defaultValue={activeTab}
        value={activeTab}
        onValueChange={setActiveTab}
      >
        <TabsList className="mb-20 md:mb-6 bg-transparent flex gap-2 justify-start w-full flex-wrap">
          <TabsTrigger
            value="markets"
            className={cn(
              'relative px-6 py-3 rounded-lg',
              'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
              'data-[state=active]:bg-[#191919] data-[state=active]:text-white'
            )}
          >
            <div className="flex items-center">
              Markets
              {activeTab === 'markets' ? (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-white/20 text-white">
                  {filteredMarketCount}
                </span>
              ) : (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {filteredMarketCount}
                </span>
              )}
            </div>
          </TabsTrigger>
          <TabsTrigger
            value="traders"
            className={cn(
              'relative px-6 py-3 rounded-lg',
              'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
              'data-[state=active]:bg-[#191919] data-[state=active]:text-white'
            )}
          >
            <div className="flex items-center">
              Traders
              {activeTab === 'traders' ? (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-white/20 text-white">
                  {traderData.length}
                </span>
              ) : (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {traderData.length}
                </span>
              )}
            </div>
          </TabsTrigger>
          <TabsTrigger
            value="tags"
            className={cn(
              'relative px-6 py-3 rounded-lg',
              'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
              'data-[state=active]:bg-[#191919] data-[state=active]:text-white'
            )}
          >
            <div className="flex items-center">
              Tags
              {activeTab === 'tags' ? (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-white/20 text-white">
                  {filteredTagData.length}
                </span>
              ) : (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {filteredTagData.length}
                </span>
              )}
            </div>
          </TabsTrigger>
          <TabsTrigger
            value="creators"
            className={cn(
              'relative px-6 py-3 rounded-lg',
              'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
              'data-[state=active]:bg-[#191919] data-[state=active]:text-white'
            )}
          >
            <div className="flex items-center">
              Creators
              {activeTab === 'creators' ? (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-white/20 text-white">
                  {filteredCreatorData.length}
                </span>
              ) : (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {filteredCreatorData.length}
                </span>
              )}
            </div>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="markets">
          {isLoadingCombinedMarkets ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#191919]" />
            </div>
          ) : groupedCombinedMarketData.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">
                No markets found matching "{query}"
              </p>
            </div>
          ) : (
            <DataTable
              columns={combinedMarketColumns}
              data={groupedCombinedMarketData}
              sorting={combinedMarketSorting}
              onSortingChange={setCombinedMarketSorting}
              pageSize={100}
              isLoading={isLoadingCombinedMarkets}
              expanded={combinedMarketExpanded}
              onExpandedChange={setCombinedMarketExpanded}
              getSubRows={(originalRow: any) => originalRow.subRows}
            />
          )}
        </TabsContent>

        <TabsContent value="traders">
          {isLoadingTraders ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#191919]" />
            </div>
          ) : traderData.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">
                No traders found matching "{query}"
              </p>
            </div>
          ) : (
            <DataTable
              columns={TraderColumns({ showTraderTags: false })}
              data={traderData}
              sorting={traderSorting}
              onSortingChange={setTraderSorting}
              isLoading={isLoadingTraders}
            />
          )}
        </TabsContent>

        <TabsContent value="tags">
          {isLoadingTags ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#191919]" />
            </div>
          ) : filteredTagData.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No tags found matching "{query}"</p>
            </div>
          ) : (
            <DataTable<AvailableTagWithCount, any>
              columns={TagColumns()}
              data={filteredTagData}
            />
          )}
        </TabsContent>

        <TabsContent value="creators">
          {isLoadingCreators ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#191919]" />
            </div>
          ) : filteredCreatorData.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">
                No creators found matching "{query}"
              </p>
            </div>
          ) : (
            <DataTable<CreatorData, any>
              columns={CreatorColumns}
              data={filteredCreatorData}
              sorting={creatorSorting}
              onSortingChange={setCreatorSorting}
              isLoading={isLoadingCreators}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Loading fallback component
function SearchLoading() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-[#191919]" />
      </div>
    </div>
  );
}

// Main page component with Suspense boundary
export default function SearchPage() {
  return (
    <Suspense fallback={<SearchLoading />}>
      <SearchPageContent />
    </Suspense>
  );
}
