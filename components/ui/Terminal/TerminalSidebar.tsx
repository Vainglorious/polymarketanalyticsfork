'use client';

import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Calendar,
  Filter,
  X
} from 'lucide-react';
import EventFilter from '../Filters/EventFilter';
import MarketFilter from '../Filters/MarketFilter';
import OutcomeFilter from '../Filters/OutcomeFilter';
import PriceRangeFilter from '../Filters/PriceRangeFilter';
import ChangeRangeFilter from '../Filters/ChangeRangeFilter';
import TagFilter from '../Filters/TagFilter';
import { Button } from '@/components/ui/Button/Button';
import TagsInput from '@/components/ui/Search/TagsInput';

interface TerminalSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  selectedEvents: string[];
  setSelectedEvents: (events: string[]) => void;
  selectedMarkets: string[];
  setSelectedMarkets: (markets: string[]) => void;
  selectedOutcomes: string[];
  setSelectedOutcomes: (outcomes: string[]) => void;
  selectedTags: string[];
  setSelectedTags: (tags: string[]) => void;
  uniqueTags: string[];
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  changeRange: [number, number];
  setChangeRange: (range: [number, number]) => void;
  uniqueEvents: string[];
  uniqueMarkets: string[];
  uniqueOutcomes: string[];
  priceRangeExtents: { min: number; max: number };
  changeRangeExtents: { min: number; max: number };
  searchTags: string[];
  setSearchTags: (tags: string[]) => void;
  selectedStatus: string;
  setSelectedStatus: (status: string) => void;
  startDateRange: [Date | null, Date | null];
  setStartDateRange: (range: [Date | null, Date | null]) => void;
  endDateRange: [Date | null, Date | null];
  setEndDateRange: (range: [Date | null, Date | null]) => void;
}

export function TerminalSidebar({
  isOpen,
  onToggle,
  selectedEvents,
  setSelectedEvents,
  selectedMarkets,
  setSelectedMarkets,
  selectedOutcomes,
  setSelectedOutcomes,
  selectedTags,
  setSelectedTags,
  uniqueTags,
  priceRange,
  setPriceRange,
  changeRange,
  setChangeRange,
  uniqueEvents,
  uniqueMarkets,
  uniqueOutcomes,
  priceRangeExtents,
  changeRangeExtents,
  searchTags,
  setSearchTags,
  selectedStatus,
  setSelectedStatus,
  startDateRange,
  setStartDateRange,
  endDateRange,
  setEndDateRange
}: TerminalSidebarProps) {
  // Filter available options based on current filters
  const filteredEvents = React.useMemo(() => {
    return uniqueEvents.filter((event) => {
      // If no status filter is applied, show all events
      if (selectedStatus === 'all') return true;

      // Find any market in this event that matches the status
      const hasMatchingStatus = uniqueMarkets.some((market) => {
        const matchesEvent = market.startsWith(event);
        const matchesStatus = selectedStatus === 'active';
        return matchesEvent && matchesStatus;
      });

      return hasMatchingStatus;
    });
  }, [uniqueEvents, uniqueMarkets, selectedStatus]);

  const filteredMarkets = React.useMemo(() => {
    return uniqueMarkets.filter((market) => {
      // Filter by selected events
      if (selectedEvents.length > 0) {
        const matchesEvent = selectedEvents.some((event) =>
          market.startsWith(event)
        );
        if (!matchesEvent) return false;
      }

      // Filter by status
      if (selectedStatus !== 'all') {
        const matchesStatus = selectedStatus === 'active';
        if (!matchesStatus) return false;
      }

      return true;
    });
  }, [uniqueMarkets, selectedEvents, selectedStatus]);

  const filteredOutcomes = React.useMemo(() => {
    return uniqueOutcomes.filter((outcome) => {
      // Filter by selected events and markets
      const matchesEventOrMarket =
        (selectedEvents.length === 0 && selectedMarkets.length === 0) ||
        selectedEvents.some((event) => outcome.startsWith(event)) ||
        selectedMarkets.some((market) => outcome.includes(market));

      // Filter by status
      if (selectedStatus !== 'all') {
        const matchesStatus = selectedStatus === 'active';
        if (!matchesStatus) return false;
      }

      return matchesEventOrMarket;
    });
  }, [uniqueOutcomes, selectedEvents, selectedMarkets, selectedStatus]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <>
      {/* Floating toggle button that's always visible */}
      <button
        onClick={onToggle}
        className="fixed top-20 left-2 z-40 bg-white p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors shadow-md"
        aria-label={isOpen ? 'Close filters' : 'Open filters'}
      >
        <Filter className="h-5 w-5 text-gray-600" />
      </button>

      <div
        className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 transition-all duration-300 ease-in-out z-20 ${
          isOpen ? 'w-96' : 'w-0'
        }`}
      >
        {/* Sidebar content */}
        <div
          className={`h-full overflow-y-auto ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        >
          <div className="p-4 space-y-6">
            {/* Sidebar Title */}
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-gray-900 ml-10 mt-1.5">
                Filters
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggle}
                className="hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Search input */}
            <div className="relative">
              <div className="relative">
                <TagsInput
                  tags={searchTags}
                  onTagsChange={setSearchTags}
                  placeholder="Search events, markets, outcomes, tags..."
                  className="w-full pl-10"
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              </div>
              <div className="mt-2 text-xs text-gray-500">
                Click on a search term to cycle through AND (+), OR (|), NOT (-)
                operators.
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  Events
                </h3>
                <EventFilter
                  events={uniqueEvents}
                  selectedEvents={selectedEvents}
                  onSelect={setSelectedEvents}
                  className="w-full"
                />
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  Markets
                </h3>
                <MarketFilter
                  markets={uniqueMarkets}
                  selectedMarkets={selectedMarkets}
                  onSelect={setSelectedMarkets}
                  className="w-full"
                />
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  Outcomes
                </h3>
                <OutcomeFilter
                  outcomes={uniqueOutcomes}
                  selectedOutcomes={selectedOutcomes}
                  onSelect={setSelectedOutcomes}
                  className="w-full"
                />
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">Tags</h3>
                <TagFilter
                  tags={uniqueTags}
                  selectedTags={selectedTags}
                  onSelect={setSelectedTags}
                  className="w-full"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Status</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedStatus('all')}
                  className={`px-3 py-1.5 text-xs rounded-full ${
                    selectedStatus === 'all'
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setSelectedStatus('active')}
                  className={`px-3 py-1.5 text-xs rounded-full ${
                    selectedStatus === 'active'
                      ? 'bg-green-600 text-white'
                      : 'bg-green-50 text-green-700 hover:bg-green-100'
                  }`}
                >
                  Active
                </button>
                <button
                  onClick={() => setSelectedStatus('inactive')}
                  className={`px-3 py-1.5 text-xs rounded-full ${
                    selectedStatus === 'inactive'
                      ? 'bg-gray-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Inactive
                </button>
              </div>
            </div>

            <div>
              <PriceRangeFilter
                minPrice={priceRangeExtents.min}
                maxPrice={priceRangeExtents.max}
                currentRange={priceRange}
                onRangeChange={setPriceRange}
                className="w-full"
              />
            </div>

            <div>
              <ChangeRangeFilter
                minChange={changeRangeExtents.min}
                maxChange={changeRangeExtents.max}
                currentRange={changeRange}
                onRangeChange={setChangeRange}
                className="w-full"
              />
            </div>

            {/* Start Date Filter */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-medium text-gray-900">
                  Start Date Range
                </h3>
                <button
                  onClick={() => setStartDateRange([null, null])}
                  className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded-md hover:bg-gray-100"
                >
                  Clear
                </button>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="date"
                    value={startDateRange[0]?.toISOString().split('T')[0] || ''}
                    onChange={(e) => {
                      const newDate = e.target.value
                        ? new Date(e.target.value)
                        : null;
                      setStartDateRange([newDate, startDateRange[1]]);
                    }}
                    className="w-full pl-10 pr-2 py-2 bg-white border border-gray-200 rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none text-xs text-gray-900"
                    placeholder="From"
                  />
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                </div>
                <div className="relative flex-1">
                  <input
                    type="date"
                    value={startDateRange[1]?.toISOString().split('T')[0] || ''}
                    onChange={(e) => {
                      const newDate = e.target.value
                        ? new Date(e.target.value)
                        : null;
                      setStartDateRange([startDateRange[0], newDate]);
                    }}
                    min={startDateRange[0]?.toISOString().split('T')[0]}
                    className="w-full pl-10 pr-2 py-2 bg-white border border-gray-200 rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none text-xs text-gray-900"
                    placeholder="To"
                  />
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>

            {/* End Date Filter */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-medium text-gray-900">
                  End Date Range
                </h3>
                <button
                  onClick={() => setEndDateRange([null, null])}
                  className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded-md hover:bg-gray-100"
                >
                  Clear
                </button>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="date"
                    value={endDateRange[0]?.toISOString().split('T')[0] || ''}
                    onChange={(e) => {
                      const newDate = e.target.value
                        ? new Date(e.target.value)
                        : null;
                      setEndDateRange([newDate, endDateRange[1]]);
                    }}
                    className="w-full pl-10 pr-2 py-2 bg-white border border-gray-200 rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none text-xs text-gray-900"
                    placeholder="From"
                  />
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                </div>
                <div className="relative flex-1">
                  <input
                    type="date"
                    value={endDateRange[1]?.toISOString().split('T')[0] || ''}
                    onChange={(e) => {
                      const newDate = e.target.value
                        ? new Date(e.target.value)
                        : null;
                      setEndDateRange([endDateRange[0], newDate]);
                    }}
                    min={endDateRange[0]?.toISOString().split('T')[0]}
                    className="w-full pl-10 pr-2 py-2 bg-white border border-gray-200 rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none text-xs text-gray-900"
                    placeholder="To"
                  />
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
