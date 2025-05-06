'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns as TraderColumns } from '@/components/ui/Traders/DashboardColumns';
import { DashboardColumns as TagColumns } from '@/components/ui/Tags/DashboardColumns';
import { CreatorColumns } from '@/components/ui/Creators/DashboardColumns';
import { usePolymarketData } from '@/context/DataContext';
import { SortingState } from '@tanstack/react-table';
import { Loader2 } from 'lucide-react';
import { MarketStats, CreatorData } from '@/utils/types';
import { GroupedMarketStats } from '@/app/api/markets-grouped/route';
import { cn } from '@/utils/cn';
import { MarketsTable } from '@/components/ui/Markets/MarketsTable';

// Define the new tag data structure - Updated to include event_count
interface AvailableTagWithCount {
  tag: string;
  event_count: number;
}

// Create a separate component that uses useSearchParams
function SearchPageContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const [activeTab, setActiveTab] = useState('markets');

  // Add state for filtered market count
  const [filteredMarketCount, setFilteredMarketCount] = useState(0);

  // Market state - sorting is now handled by MarketsTable
  // const [marketSorting, setMarketSorting] = useState<SortingState>([
  //   { id: 'volume', desc: true }
  // ]);

  // Trader state
  const [traderSorting, setTraderSorting] = useState<SortingState>([
    { id: 'overall_gain', desc: true }
  ]);

  // Tag state - remove sorting as it's just a list of names now
  // const [tagSorting, setTagSorting] = useState<SortingState>([
  //   { id: 'total_volume', desc: true }
  // ]);

  // Creator state
  const [creatorSorting, setCreatorSorting] = useState<SortingState>([
    { id: 'total_volume', desc: true }
  ]);

  const {
    // marketQuery, // We will use groupedMarketQuery for the markets tab
    groupedMarketQuery, // Add this
    traderPnlQuery,
    availableTagsQuery,
    creatorDataQuery
  } = usePolymarketData();

  // Fetch data for MarketsTable using groupedMarketQuery
  const { data: rawGroupedMarketData = [], isLoading: isLoadingMarkets } =
    groupedMarketQuery(true);

  const { data: traderData = [], isLoading: isLoadingTraders } = traderPnlQuery(
    query,
    traderSorting[0]
  );
  const tagQueryResult = availableTagsQuery(true);
  const availableTagsData = (tagQueryResult.data ||
    []) as AvailableTagWithCount[];
  const isLoadingTags = tagQueryResult.isLoading;

  const creatorQueryResult = creatorDataQuery(query, creatorSorting, true);
  const creatorData = creatorQueryResult.data || [];
  const isLoadingCreators = creatorQueryResult.isLoading;

  // Filter market data based on search query - This will be handled by MarketsTable via initialSearchQuery
  // const filteredMarketData = React.useMemo(() => {
  //   return marketData as MarketStats[];
  // }, [marketData]);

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
    return (creatorData as CreatorData[]).filter((creator: CreatorData) =>
      creator.creator_name.toLowerCase().includes(query.toLowerCase())
    );
  }, [creatorData, query]);

  useEffect(() => {
    if (
      !isLoadingMarkets &&
      !isLoadingTraders &&
      !isLoadingTags &&
      !isLoadingCreators
    ) {
      const counts = {
        markets:
          filteredMarketCount > 0
            ? filteredMarketCount
            : rawGroupedMarketData.length, // Use filtered count if available
        traders: traderData.length,
        tags: filteredTagData.length,
        creators: filteredCreatorData.length
      };

      const maxTab = Object.entries(counts).reduce(
        (max, [tab, count]) => (count > max.count ? { tab, count } : max),
        { tab: 'markets', count: -1 }
      );
      setActiveTab(maxTab.tab);
    }
  }, [
    rawGroupedMarketData,
    filteredMarketCount, // Add to dependencies
    traderData,
    filteredTagData,
    filteredCreatorData,
    isLoadingMarkets,
    isLoadingTraders,
    isLoadingTags,
    isLoadingCreators
  ]);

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
          Found{' '}
          {filteredMarketCount > 0
            ? filteredMarketCount
            : rawGroupedMarketData.length}{' '}
          markets, {traderData.length} traders, {filteredTagData.length} tags,
          and {filteredCreatorData.length} creators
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
              'data-[state=active]:bg-[#1652f0] data-[state=active]:text-white'
            )}
          >
            <div className="flex items-center">
              Markets
              {activeTab === 'markets' ? (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-white/20 text-white">
                  {filteredMarketCount > 0
                    ? filteredMarketCount
                    : rawGroupedMarketData.length}
                </span>
              ) : (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-500">
                  {filteredMarketCount > 0
                    ? filteredMarketCount
                    : rawGroupedMarketData.length}
                </span>
              )}
            </div>
          </TabsTrigger>
          <TabsTrigger
            value="traders"
            className={cn(
              'relative px-6 py-3 rounded-lg',
              'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-500',
              'data-[state=active]:bg-[#1652f0] data-[state=active]:text-white'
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
              'data-[state=active]:bg-[#1652f0] data-[state=active]:text-white'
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
              'data-[state=active]:bg-[#1652f0] data-[state=active]:text-white'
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
          {isLoadingMarkets && rawGroupedMarketData.length === 0 ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
            </div>
          ) : (
            <MarketsTable
              rawMarketData={rawGroupedMarketData}
              isLoading={isLoadingMarkets}
              initialSearchQuery={query}
              manageUrlState={false}
              showFilters={false}
              onFilteredCountChange={setFilteredMarketCount}
            />
          )}
        </TabsContent>

        <TabsContent value="traders">
          {isLoadingTraders ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
            </div>
          ) : traderData.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">
                No traders found matching "{query}"
              </p>
            </div>
          ) : (
            <DataTable
              columns={TraderColumns}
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
              <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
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
              <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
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
        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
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
