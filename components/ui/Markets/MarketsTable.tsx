'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { GroupedMarketStats } from '@/app/api/markets-grouped/route';
import { Loader2, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import TagsInput from '../Search/TagsInput'; // Adjusted path
import { useRouter, useSearchParams } from 'next/navigation';
import StatusFilter from './StatusFilter'; // Path relative to components/ui/Markets/
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import CategorySelector from '../Filters/CategorySelector'; // Adjusted path
import { cn } from '@/utils';

interface MarketsTableProps {
  rawMarketData: GroupedMarketStats[];
  isLoading: boolean;
  isError?: boolean;
  initialSearchQuery?: string;
  initialSelectedStatuses?: string[];
  initialSelectedCategory?: string;
  initialSorting?: { id: string; desc: boolean }[];
  initialPageSize?: number;
  manageUrlState?: boolean;
  className?: string;
  showFilters?: boolean;
  onFilteredCountChange?: (count: number) => void;
}

export function MarketsTable({
  rawMarketData,
  isLoading,
  isError,
  initialSearchQuery,
  initialSelectedStatuses,
  initialSelectedCategory,
  initialSorting,
  initialPageSize,
  manageUrlState = false,
  className,
  showFilters = true,
  onFilteredCountChange
}: MarketsTableProps) {
  const router = manageUrlState ? useRouter() : null;
  const searchParams = manageUrlState ? useSearchParams() : null;

  // Initial state from props or defaults
  const [searchTags, setSearchTags] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sorting, setSorting] = useState<{ id: string; desc: boolean }[]>(
    initialSorting || [{ id: 'event_open_interest', desc: true }]
  );
  const [pageSize, setPageSize] = useState(initialPageSize || 10);

  // State for UI interaction
  const [expandedEvents, setExpandedEvents] = useState<Record<string, boolean>>(
    {}
  );
  const [page, setPage] = useState(0);
  const [expandedDescriptions, setExpandedDescriptions] = useState<
    Record<string, boolean>
  >({});
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (manageUrlState && searchParams) {
      // Load state from URL params if managing URL state
      const query = searchParams.get('q');
      setSearchTags(
        query
          ? query.split(',').filter(Boolean)
          : initialSearchQuery
              ?.split(',')
              .map((t) => t.trim())
              .filter(Boolean) || []
      );

      const statusFilter = searchParams.get('statusFilter');
      setSelectedStatuses(
        statusFilter
          ? statusFilter.split(',').filter(Boolean)
          : initialSelectedStatuses || []
      );

      const categoryParam = searchParams.get('category');
      setSelectedCategory(categoryParam || initialSelectedCategory || '');

      const sortParam = searchParams.get('sort');
      try {
        setSorting(
          sortParam
            ? JSON.parse(sortParam)
            : initialSorting || [{ id: 'event_open_interest', desc: true }]
        );
      } catch (e) {
        console.error('Failed to parse sorting param:', e);
        setSorting(
          initialSorting || [{ id: 'event_open_interest', desc: true }]
        );
      }

      const pageSizeParam = searchParams.get('pageSize');
      setPageSize(
        pageSizeParam ? parseInt(pageSizeParam, 10) : initialPageSize || 10
      );

      setPage(0);
      setInitialized(true);
    } else {
      // Initialize from props if not managing URL state
      setSearchTags(
        initialSearchQuery
          ? initialSearchQuery
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : []
      );
      setSelectedStatuses(initialSelectedStatuses || []);
      setSelectedCategory(initialSelectedCategory || '');
      setSorting(initialSorting || [{ id: 'event_open_interest', desc: true }]);
      setPageSize(initialPageSize || 10);
      setPage(0);
      setInitialized(true); // Mark as initialized after prop-based setup
    }
  }, [
    manageUrlState,
    searchParams,
    initialSearchQuery,
    initialSelectedStatuses,
    initialSelectedCategory,
    initialSorting,
    initialPageSize
  ]); // Dependencies for initial setup

  // Effect to directly update searchTags from initialSearchQuery when not managing URL state
  useEffect(() => {
    if (!manageUrlState) {
      setSearchTags(
        initialSearchQuery
          ? initialSearchQuery
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : []
      );
    }
  }, [initialSearchQuery, manageUrlState]);

  // Update URL when filters change (only if managing URL state)
  useEffect(() => {
    if (!manageUrlState || !router || !searchParams || !initialized) return;

    const params = new URLSearchParams();

    if (searchTags.length > 0) {
      params.set('q', searchTags.join(','));
    }

    if (
      selectedStatuses.length > 0 &&
      (selectedStatuses.length > 1 || selectedStatuses[0] !== 'Active')
    ) {
      params.set('statusFilter', selectedStatuses.join(','));
    }

    if (selectedCategory) {
      params.set('category', selectedCategory);
    }

    if (
      sorting.length > 0 &&
      JSON.stringify(sorting) !==
        JSON.stringify([{ id: 'event_open_interest', desc: true }])
    ) {
      try {
        params.set('sort', JSON.stringify(sorting));
      } catch (e) {
        console.error('Failed to stringify sorting:', e);
      }
    }

    if (pageSize !== 10) {
      params.set('pageSize', pageSize.toString());
    }

    const currentParams = new URLSearchParams(searchParams.toString());
    const newParams = new URLSearchParams(params.toString());

    const areParamsEqual = (
      params1: URLSearchParams,
      params2: URLSearchParams
    ) => {
      const params1Entries = Array.from(params1.entries()).sort();
      const params2Entries = Array.from(params2.entries()).sort();
      if (params1Entries.length !== params2Entries.length) return false;
      for (let i = 0; i < params1Entries.length; i++) {
        const [key1, value1] = params1Entries[i];
        const [key2, value2] = params2Entries[i];
        if (key1 !== key2) return false;
        if (key1 === 'q') {
          const tags1 = value1.split(',').sort();
          const tags2 = value2.split(',').sort();
          if (tags1.length !== tags2.length) return false;
          for (let j = 0; j < tags1.length; j++) {
            if (tags1[j] !== tags2[j]) return false;
          }
        } else if (value1 !== value2) {
          return false;
        }
      }
      return true;
    };

    if (!areParamsEqual(currentParams, newParams)) {
      router.push(`?${params.toString()}`, { scroll: false });
    }
  }, [
    searchTags,
    selectedStatuses,
    selectedCategory,
    sorting,
    pageSize,
    router,
    searchParams,
    initialized,
    manageUrlState
  ]);

  const processedData = useMemo(() => {
    const eventMap = new Map<string, GroupedMarketStats[]>();
    rawMarketData.forEach((market: any) => {
      const eventId = market.event_id;
      if (!eventMap.has(eventId)) {
        eventMap.set(eventId, []);
      }
      eventMap.get(eventId)?.push(market as GroupedMarketStats);
    });

    const events: GroupedMarketStats[] = [];
    const markets: Record<string, GroupedMarketStats[]> = {};

    eventMap.forEach((items, eventId) => {
      if (items.length > 0) {
        const event = { ...items[0], isSubRow: false };
        events.push(event);
        const sortedMarkets = [...items].sort((a, b) => {
          const priceA = a.outcome_1_price ?? 0;
          const priceB = b.outcome_1_price ?? 0;
          return priceB - priceA;
        });
        markets[eventId] = sortedMarkets.map((market) => ({
          ...market,
          isSubRow: true,
          parentId: eventId
        }));
      }
    });

    const sortEvents = (a: GroupedMarketStats, b: GroupedMarketStats) => {
      for (const sort of sorting) {
        const aValue = a[sort.id as keyof GroupedMarketStats];
        const bValue = b[sort.id as keyof GroupedMarketStats];
        if (aValue !== bValue) {
          if (typeof aValue === 'number' && typeof bValue === 'number') {
            return sort.desc ? bValue - aValue : aValue - bValue;
          }
          if (typeof aValue === 'string' && typeof bValue === 'string') {
            return sort.desc
              ? bValue.localeCompare(aValue)
              : aValue.localeCompare(bValue);
          }
        }
      }
      return 0;
    };
    const sortedEvents = [...events].sort(sortEvents);
    return { events: sortedEvents, markets };
  }, [rawMarketData, sorting]);

  const availableCategories = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    processedData.events.forEach((event) => {
      if (event.event_tags && event.event_tags.length > 0) {
        event.event_tags.forEach((tag) => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      }
    });
    return Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag: tag, event_count: count }))
      .sort((a, b) => a.tag.localeCompare(b.tag));
  }, [processedData.events]);

  const allStatuses = useMemo(() => {
    const statusSet = new Set<string>();
    Object.values(processedData.markets).forEach((marketList) => {
      marketList.forEach((market) => {
        if (market.market_status) {
          statusSet.add(market.market_status);
        }
      });
    });
    return Array.from(statusSet).sort();
  }, [processedData.markets]);

  const filteredData = useMemo(() => {
    if (
      searchTags.length === 0 &&
      !selectedCategory &&
      selectedStatuses.length === 0
    ) {
      return processedData;
    }

    const events = processedData.events;
    const marketsMap = processedData.markets;

    const andTags = searchTags
      .filter((tag) => tag.startsWith('+'))
      .map((tag) => tag.substring(1).toLowerCase());
    const orTags = searchTags
      .filter((tag) => tag.startsWith('|'))
      .map((tag) => tag.substring(1).toLowerCase());
    const notTags = searchTags
      .filter((tag) => tag.startsWith('-'))
      .map((tag) => tag.substring(1).toLowerCase());
    const plainTags = searchTags
      .filter(
        (tag) =>
          !tag.startsWith('+') && !tag.startsWith('|') && !tag.startsWith('-')
      )
      .map((tag) => tag.toLowerCase());

    const marketMatchesTerm = (market: GroupedMarketStats, term: string) => {
      const marketTitleLower = (market.market_title || '').toLowerCase();
      const outcome1Lower = (market.outcome_1_title || '').toLowerCase();
      const outcome2Lower = (market.outcome_2_title || '').toLowerCase();
      return (
        marketTitleLower.includes(term) ||
        outcome1Lower.includes(term) ||
        outcome2Lower.includes(term)
      );
    };

    const filteredEvents: GroupedMarketStats[] = [];
    const filteredMarkets: Record<string, GroupedMarketStats[]> = {};

    events.forEach((event) => {
      const eventTitleLower = event.event_title.toLowerCase();
      const eventTagsLower = (event.event_tags || []).map((tag) =>
        tag.toLowerCase()
      );
      const eventDescriptionLower = (
        event.event_description || ''
      ).toLowerCase();
      const eventAllMarkets = marketsMap[event.event_id] || [];

      const eventMatchesTerm = (term: string) => {
        return (
          eventTitleLower.includes(term) ||
          eventDescriptionLower.includes(term) ||
          eventTagsLower.some((tag) => tag.includes(term)) ||
          eventAllMarkets.some((market) => marketMatchesTerm(market, term))
        );
      };

      const categoryMatch =
        !selectedCategory ||
        (event.event_tags && event.event_tags.includes(selectedCategory));

      const plainTagsMatchEvent =
        plainTags.length === 0 ||
        plainTags.every((tag) => eventMatchesTerm(tag));
      const andTagsMatchEvent =
        andTags.length === 0 || andTags.every((tag) => eventMatchesTerm(tag));
      const mandatoryEventConditionsMet =
        plainTagsMatchEvent && andTagsMatchEvent;

      let eventMatchesSearchLogic;
      if (orTags.length > 0) {
        const anyOrTagMatchesEvent = orTags.some((tag) =>
          eventMatchesTerm(tag)
        );
        eventMatchesSearchLogic =
          mandatoryEventConditionsMet || anyOrTagMatchesEvent;
      } else {
        eventMatchesSearchLogic = mandatoryEventConditionsMet;
      }

      const eventNotMatchesNotTags =
        notTags.length === 0 || !notTags.some((tag) => eventMatchesTerm(tag));
      const eventSearchCriteriaMet =
        eventMatchesSearchLogic && eventNotMatchesNotTags;

      const matchingMarkets = eventAllMarkets.filter((market) => {
        const statusMatch =
          selectedStatuses.length === 0 ||
          selectedStatuses.includes(market.market_status);
        if (!statusMatch) return false;

        const marketSpecificMatch = (term: string) =>
          marketMatchesTerm(market, term);

        const plainTagsMatchMarket =
          plainTags.length === 0 ||
          plainTags.every((tag) => marketSpecificMatch(tag));
        const andTagsMatchMarket =
          andTags.length === 0 ||
          andTags.every((tag) => marketSpecificMatch(tag));
        const mandatoryMarketConditionsMet =
          plainTagsMatchMarket && andTagsMatchMarket;

        let marketMatchesSearchTermLogic;
        if (orTags.length > 0) {
          const anyOrTagMatchesMarket = orTags.some((tag) =>
            marketSpecificMatch(tag)
          );
          marketMatchesSearchTermLogic =
            mandatoryMarketConditionsMet || anyOrTagMatchesMarket;
        } else {
          marketMatchesSearchTermLogic = mandatoryMarketConditionsMet;
        }

        const marketNotMatchesNotTags =
          notTags.length === 0 ||
          !notTags.some((tag) => marketSpecificMatch(tag));
        return marketMatchesSearchTermLogic && marketNotMatchesNotTags;
      });

      let shouldInclude = false;
      if (categoryMatch) {
        if (searchTags.length > 0 || selectedCategory) {
          const statusCompatibleMarkets = eventAllMarkets.filter(
            (market) =>
              selectedStatuses.length === 0 ||
              selectedStatuses.includes(market.market_status)
          );

          if (eventSearchCriteriaMet) {
            // If the event entity itself matches the search/category,
            // it should only be included if it also has markets that meet the status criteria.
            shouldInclude = statusCompatibleMarkets.length > 0;
          } else {
            // Event entity itself does not match search/category.
            // Inclusion depends on `matchingMarkets` (which are status AND search filtered).
            shouldInclude = matchingMarkets.length > 0;
          }
        } else {
          // No search or category filter active.
          // Inclusion depends only on markets matching selected statuses.
          // `matchingMarkets` are already filtered by status (search terms are empty here).
          shouldInclude = matchingMarkets.length > 0;
        }
      }

      if (shouldInclude) {
        filteredEvents.push(event);
        if (eventSearchCriteriaMet || searchTags.length === 0) {
          filteredMarkets[event.event_id] = eventAllMarkets.filter(
            (market) =>
              selectedStatuses.length === 0 ||
              selectedStatuses.includes(market.market_status)
          );
        } else {
          filteredMarkets[event.event_id] = matchingMarkets;
        }
      }
    });

    return {
      events: filteredEvents,
      markets: filteredMarkets
    };
  }, [
    processedData,
    searchTags,
    selectedStatuses,
    selectedCategory
    // Removed sorting, pageSize, router, searchParams, initialized from deps as they don't directly affect filtering logic itself
    // but rather how data is presented or sourced, which is handled by other memos/effects.
  ]);

  const paginatedEvents = useMemo(() => {
    const start = page * pageSize;
    const end = start + pageSize;
    return filteredData.events.slice(start, end);
  }, [filteredData.events, page, pageSize]);

  const totalPages = Math.ceil(filteredData.events.length / pageSize);

  const toggleEventExpansion = (eventId: string) => {
    setExpandedEvents((prev) => ({
      ...prev,
      [eventId]: !prev[eventId]
    }));
  };

  const toggleAllEvents = () => {
    const allCurrentlyExpanded = paginatedEvents.every(
      (event) => expandedEvents[event.event_id]
    );
    const newExpandedState: Record<string, boolean> = {};
    paginatedEvents.forEach((event) => {
      newExpandedState[event.event_id] = !allCurrentlyExpanded;
    });
    setExpandedEvents((prev) => ({
      ...prev,
      ...newExpandedState
    }));
  };

  const allExpanded = useMemo(() => {
    return (
      paginatedEvents.length > 0 &&
      paginatedEvents.every((event) => expandedEvents[event.event_id])
    );
  }, [paginatedEvents, expandedEvents]);

  const toggleDescription = (eventId: string) => {
    setExpandedDescriptions((prev) => ({
      ...prev,
      [eventId]: !prev[eventId]
    }));
  };

  // Add effect to call onFilteredCountChange when filtered data changes
  useEffect(() => {
    if (onFilteredCountChange) {
      onFilteredCountChange(filteredData.events.length);
    }
  }, [filteredData.events.length, onFilteredCountChange]);

  if (isLoading && rawMarketData.length === 0) {
    return (
      <div className="mt-2 bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200 shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider w-8"></th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider min-w-[450px]">
                  Title
                </th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider">
                  Status
                </th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider">
                  Open Interest
                </th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider">
                  Volume
                </th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider">
                  Start Date
                </th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider">
                  End Date
                </th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider min-w-[170px]">
                  Tags
                </th>
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider w-[350px]">
                  Description
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {Array.from({ length: 10 }).map((_, i) => (
                <tr key={`skeleton-${i}`} className="bg-white">
                  {Array.from({ length: 9 }).map((_, j) => (
                    <td key={`skeleton-cell-${i}-${j}`} className="px-2 py-4">
                      <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const renderSortHeader = (id: string, label: string) => {
    const currentSort = sorting.find((s) => s.id === id);
    const isActive = Boolean(currentSort);
    const isDesc = currentSort?.desc;

    return (
      <Button
        onClick={() => {
          if (isActive) {
            if (isDesc) {
              setSorting([{ id, desc: false }]);
            } else {
              // Reset to default sort if clicking asc on current sort
              setSorting([{ id: 'event_open_interest', desc: true }]);
            }
          } else {
            setSorting([{ id, desc: true }]);
          }
        }}
        className="font-medium text-xs text-gray-700 hover:text-gray-900 bg-transparent hover:bg-transparent p-0 h-auto"
      >
        {label}
        {isActive && <span className="ml-1">{isDesc ? '↓' : '↑'}</span>}
      </Button>
    );
  };

  return (
    <div className={cn('w-full', className)}>
      {showFilters && (
        <div className="mb-4 grid grid-cols-1 lg:grid-cols-6 gap-4">
          <div className="lg:col-span-3">
            <TagsInput
              tags={searchTags}
              onTagsChange={setSearchTags}
              placeholder="Search by event title, description, tags, market title, or outcomes..."
              className="w-full"
            />
            <div className="mt-2 flex justify-between items-center">
              <div className="text-xs text-gray-500">
                Click on a tag to cycle through AND (+), OR (|), NOT (-)
                operators.
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:col-span-3 gap-4 items-start">
            <div>
              <CategorySelector
                categories={availableCategories}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
              />
            </div>
            <div>
              <StatusFilter
                selectedStatuses={selectedStatuses}
                onSelect={setSelectedStatuses}
                availableStatuses={allStatuses}
              />
            </div>
          </div>
        </div>
      )}

      {isLoading && !isError && (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-16 w-16 animate-spin text-[#191919]" />
        </div>
      )}

      {!isLoading && isError && (
        <div className="text-center py-10 text-red-500">
          Error loading markets. Please try again later.
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <div className="mt-2 bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200 shadow-md relative">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider w-8">
                      <button
                        onClick={toggleAllEvents}
                        className="p-0.5 rounded-full hover:bg-gray-100 bg-gray-100 flex items-center justify-center w-5 h-5"
                        title={allExpanded ? 'Collapse All' : 'Expand All'}
                      >
                        {allExpanded ? (
                          <Minus className="h-3 w-3 text-gray-500" />
                        ) : (
                          <Plus className="h-3 w-3 text-gray-500" />
                        )}
                      </button>
                    </th>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider min-w-[450px]">
                      {renderSortHeader('event_title', 'Title')}
                    </th>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider">
                      {renderSortHeader('event_status', 'Status')}
                    </th>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider">
                      {renderSortHeader('event_open_interest', 'Open Interest')}
                    </th>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider">
                      {renderSortHeader('event_volume', 'Volume')}
                    </th>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider">
                      {renderSortHeader('event_start_date', 'Start Date')}
                    </th>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider">
                      {renderSortHeader('event_end_date', 'End Date')}
                    </th>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider min-w-[170px]">
                      Tags
                    </th>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-700 tracking-wider w-[350px]">
                      Description
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedEvents.map((event) => {
                    const isExpanded = expandedEvents[event.event_id] || false;
                    const markets = filteredData.markets[event.event_id] || [];

                    return (
                      <React.Fragment key={event.event_id}>
                        <tr className="bg-white hover:bg-gray-50">
                          <td className="px-2 py-2 whitespace-nowrap">
                            <button
                              onClick={() =>
                                toggleEventExpansion(event.event_id)
                              }
                              className="p-0.5 rounded-full hover:bg-gray-100 bg-gray-100 flex items-center justify-center w-5 h-5"
                            >
                              {isExpanded ? (
                                <Minus className="h-3 w-3 text-gray-500" />
                              ) : (
                                <Plus className="h-3 w-3 text-gray-500" />
                              )}
                            </button>
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap">
                            <div className="flex items-center">
                              {event.event_icon && (
                                <img
                                  src={event.event_icon}
                                  alt={event.event_title}
                                  className="w-6 h-6 mr-1 rounded-full flex-shrink-0"
                                />
                              )}
                              <a
                                href={`/markets/${event.event_id}`}
                                className="text-xs font-medium text-gray-900 hover:text-gray-700 underline"
                              >
                                {event.event_title}
                              </a>
                            </div>
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap">
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-xs ${
                                event.event_status === 'Active'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {event.event_status}
                            </span>
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap">
                            <div className="flex flex-col gap-1 pr-2">
                              <div className="relative w-full h-1.5">
                                <div className="absolute inset-0 rounded-full bg-gray-100">
                                  {(() => {
                                    const maxOpenInterest = Math.max(
                                      ...paginatedEvents.map(
                                        (e) => e.event_open_interest
                                      )
                                    );
                                    const percentage =
                                      maxOpenInterest > 0
                                        ? (event.event_open_interest /
                                            maxOpenInterest) *
                                          100
                                        : 0;
                                    return (
                                      <div
                                        className="absolute inset-y-0 left-0 rounded-full bg-blue-500"
                                        style={{ width: `${percentage}%` }}
                                      />
                                    );
                                  })()}
                                </div>
                              </div>
                              <div className="text-xs text-right font-medium tabular-nums">
                                {new Intl.NumberFormat('en-US', {
                                  style: 'currency',
                                  currency: 'USD',
                                  maximumFractionDigits: 0
                                }).format(event.event_open_interest)}
                              </div>
                            </div>
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap">
                            <div className="flex flex-col gap-1 pr-2">
                              <div className="relative w-full h-1.5">
                                <div className="absolute inset-0 rounded-full bg-gray-100">
                                  {(() => {
                                    const maxVolume = Math.max(
                                      ...paginatedEvents.map(
                                        (e) => e.event_volume
                                      )
                                    );
                                    const percentage =
                                      maxVolume > 0
                                        ? (event.event_volume / maxVolume) * 100
                                        : 0;
                                    return (
                                      <div
                                        className="absolute inset-y-0 left-0 rounded-full bg-blue-500"
                                        style={{ width: `${percentage}%` }}
                                      />
                                    );
                                  })()}
                                </div>
                              </div>
                              <div className="text-xs text-right font-medium tabular-nums">
                                {new Intl.NumberFormat('en-US', {
                                  style: 'currency',
                                  currency: 'USD',
                                  maximumFractionDigits: 0
                                }).format(event.event_volume)}
                              </div>
                            </div>
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-700">
                            {event.event_start_date
                              ? new Date(
                                  event.event_start_date
                                ).toLocaleDateString()
                              : '-'}
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-700">
                            {event.event_end_date
                              ? new Date(
                                  event.event_end_date
                                ).toLocaleDateString()
                              : '-'}
                          </td>
                          <td className="px-2 py-2 whitespace-nowrap">
                            <div className="flex flex-wrap gap-0.5 items-center">
                              {event.event_tags &&
                              event.event_tags.length > 0 ? (
                                <>
                                  <a
                                    href={`/tags/${encodeURIComponent(event.event_tags[0])}`}
                                    className="px-1.5 py-0.5 text-xs rounded-full bg-[#191919]/10 text-[#191919] hover:bg-[#191919]/20 transition-colors"
                                  >
                                    {event.event_tags[0]}
                                  </a>
                                  {event.event_tags.length > 1 && (
                                    <span className="px-1.5 py-0.5 text-xs rounded-full bg-[#191919]/5 text-[#191919]/90">
                                      +{event.event_tags.length - 1}
                                    </span>
                                  )}
                                </>
                              ) : null}
                            </div>
                          </td>
                          <td className="px-2 py-2 w-[350px]">
                            {event.event_description ? (
                              <div
                                className="text-xs text-gray-700"
                                style={{ maxWidth: '350px' }}
                              >
                                {!expandedDescriptions[event.event_id] ? (
                                  <>
                                    <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                                      {`${event.event_description.substring(0, 50)}${event.event_description.length > 50 ? '... ' : ''}`}
                                    </span>
                                    {event.event_description.length > 50 && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          toggleDescription(event.event_id);
                                        }}
                                        className="text-blue-600 hover:text-blue-800 inline-block ml-1"
                                      >
                                        More
                                      </button>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    <span className="whitespace-normal break-words">
                                      {event.event_description}
                                    </span>{' '}
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleDescription(event.event_id);
                                      }}
                                      className="text-blue-600 hover:text-blue-800 inline-block ml-1"
                                    >
                                      Less
                                    </button>
                                  </>
                                )}
                              </div>
                            ) : (
                              <div className="text-xs text-gray-500">-</div>
                            )}
                          </td>
                        </tr>

                        {isExpanded &&
                          markets.map((market) => (
                            <tr
                              key={market.market_id}
                              className="bg-gray-50/50"
                            >
                              <td className="px-2 py-1.5 whitespace-nowrap"></td>
                              <td className="px-2 py-1.5 whitespace-nowrap">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center pl-4">
                                    {market.market_icon && (
                                      <img
                                        src={market.market_icon}
                                        alt={market.market_title}
                                        className="w-4 h-4 mr-1 rounded-full flex-shrink-0"
                                      />
                                    )}
                                    <span className="text-xs text-gray-700">
                                      {market.market_title}
                                    </span>
                                  </div>
                                  <div className="w-36">
                                    <div className="flex items-center justify-between text-xs text-gray-700 mb-1">
                                      <span>{market.outcome_2_title}</span>
                                      <span className="font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                                        {market.outcome_1_price
                                          ? `$${market.outcome_1_price.toFixed(2)}`
                                          : '-'}
                                      </span>
                                      <span>{market.outcome_1_title}</span>
                                    </div>
                                    <div className="h-4 relative bg-gray-100 rounded-md overflow-hidden">
                                      <div
                                        className="bg-green-500 h-full"
                                        style={{
                                          width: `${market.outcome_1_price ? market.outcome_1_price * 100 : 50}%`
                                        }}
                                      ></div>
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-2 py-1.5 whitespace-nowrap">
                                <span
                                  className={`px-1.5 py-0.5 rounded-full text-xs ${
                                    market.market_status === 'Active'
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}
                                >
                                  {market.market_status}
                                </span>
                              </td>
                              <td className="px-2 py-1.5 whitespace-nowrap">
                                <div className="flex flex-col gap-1 pr-2">
                                  <div className="relative w-full h-1.5">
                                    <div className="absolute inset-0 rounded-full bg-gray-100">
                                      {(() => {
                                        const maxOpenInterest = Math.max(
                                          ...markets.map(
                                            (m) => m.market_open_interest
                                          )
                                        );
                                        const percentage =
                                          maxOpenInterest > 0
                                            ? (market.market_open_interest /
                                                maxOpenInterest) *
                                              100
                                            : 0;
                                        return (
                                          <div
                                            className="absolute inset-y-0 left-0 rounded-full bg-blue-400"
                                            style={{ width: `${percentage}%` }}
                                          />
                                        );
                                      })()}
                                    </div>
                                  </div>
                                  <div className="text-xs text-right font-medium tabular-nums">
                                    {new Intl.NumberFormat('en-US', {
                                      style: 'currency',
                                      currency: 'USD',
                                      maximumFractionDigits: 0
                                    }).format(market.market_open_interest)}
                                  </div>
                                </div>
                              </td>
                              <td className="px-2 py-1.5 whitespace-nowrap">
                                <div className="flex flex-col gap-1 pr-2">
                                  <div className="relative w-full h-1.5">
                                    <div className="absolute inset-0 rounded-full bg-gray-100">
                                      {(() => {
                                        const maxVolume = Math.max(
                                          ...markets.map((m) => m.market_volume)
                                        );
                                        const percentage =
                                          maxVolume > 0
                                            ? (market.market_volume /
                                                maxVolume) *
                                              100
                                            : 0;
                                        return (
                                          <div
                                            className="absolute inset-y-0 left-0 rounded-full bg-blue-400"
                                            style={{ width: `${percentage}%` }}
                                          />
                                        );
                                      })()}
                                    </div>
                                  </div>
                                  <div className="text-xs text-right font-medium tabular-nums">
                                    {new Intl.NumberFormat('en-US', {
                                      style: 'currency',
                                      currency: 'USD',
                                      maximumFractionDigits: 0
                                    }).format(market.market_volume)}
                                  </div>
                                </div>
                              </td>
                              <td className="px-2 py-1.5 whitespace-nowrap"></td>
                              <td className="px-2 py-1.5 whitespace-nowrap"></td>
                              <td className="px-2 py-1.5 whitespace-nowrap"></td>
                              <td className="px-2 py-1.5 whitespace-nowrap w-[350px]"></td>
                            </tr>
                          ))}
                      </React.Fragment>
                    );
                  })}
                  {paginatedEvents.length === 0 && !isLoading && (
                    <tr>
                      <td
                        colSpan={9}
                        className="text-center py-10 text-gray-500"
                      >
                        No markets found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 0 && (
            <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-t border-gray-200 sm:px-4">
              <div className="flex items-center whitespace-nowrap">
                <span className="text-xs text-gray-700 mr-2">Show</span>
                <Select
                  value={pageSize.toString()}
                  onValueChange={(value) => {
                    setPageSize(Number(value));
                    setPage(0);
                  }}
                >
                  <SelectTrigger className="text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 h-7 px-2 py-0 min-w-[60px]">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    {[10, 50, 100].map((size) => (
                      <SelectItem key={size} value={size.toString()}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-xs text-gray-700 ml-2">per page</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-xs text-gray-700">
                  Page {page + 1} of {totalPages || 1}
                </span>
                <button
                  onClick={() =>
                    setPage((p) => Math.min(totalPages - 1, p + 1))
                  }
                  disabled={page >= totalPages - 1 || totalPages === 0}
                  className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MarketsTable;
