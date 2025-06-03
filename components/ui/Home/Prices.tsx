'use client';

import { useState, useMemo } from 'react';
import { usePolymarketData } from '@/context/DataContext';
import { motion } from 'framer-motion';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { SortingState } from '@tanstack/react-table';
import { PricesColumns, PriceData } from './PricesColumns';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import * as Slider from '@radix-ui/react-slider';
import { Search, X } from 'lucide-react';

export function Prices() {
  const { homePricesQuery } = usePolymarketData();
  const { data: pricesData, isLoading, isError } = homePricesQuery(true);

  // State for sorting and pagination
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'one_day_price_change', desc: true }
  ]);
  const [pageSize, setPageSize] = useState<number>(10);

  // Filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedDateRange, setSelectedDateRange] = useState<string | null>(
    null
  );

  // Get column definitions
  const columns = useMemo(() => PricesColumns(), []);

  // Get price data
  const prices = useMemo(() => {
    if (!pricesData?.data) return [];
    return pricesData.data as PriceData[];
  }, [pricesData]);

  // Filtered data based on all filters
  const filteredPrices = useMemo(() => {
    if (!prices || prices.length === 0) return [];

    return prices.filter((price) => {
      // Search filter
      if (searchQuery) {
        const searchLower = searchQuery.toLowerCase();
        const marketTitle = price.market_title?.toLowerCase() || '';
        const eventTitle = price.event_title?.toLowerCase() || '';
        const outcome1 = price.outcome_1_title?.toLowerCase() || '';
        const outcome2 = price.outcome_2_title?.toLowerCase() || '';

        // Parse tags
        let tags: string[] = [];
        if (Array.isArray(price.event_tags)) {
          tags = price.event_tags;
        } else if (
          typeof price.event_tags === 'string' &&
          price.event_tags.length > 0
        ) {
          try {
            const parsed = JSON.parse(price.event_tags);
            tags = Array.isArray(parsed) ? parsed : [];
          } catch {
            tags = price.event_tags
              .split(';')
              .map((tag: string) => tag.trim())
              .filter(Boolean);
          }
        }
        const tagsString = tags.join(' ').toLowerCase();

        const matchesSearch =
          marketTitle.includes(searchLower) ||
          eventTitle.includes(searchLower) ||
          outcome1.includes(searchLower) ||
          outcome2.includes(searchLower) ||
          tagsString.includes(searchLower);

        if (!matchesSearch) return false;
      }

      // Price range filter
      if (
        price.outcome_1_price < priceRange[0] ||
        price.outcome_1_price > priceRange[1]
      ) {
        return false;
      }

      // Tag filter
      if (selectedTags.length > 0) {
        let tags: string[] = [];
        if (Array.isArray(price.event_tags)) {
          tags = price.event_tags;
        } else if (
          typeof price.event_tags === 'string' &&
          price.event_tags.length > 0
        ) {
          try {
            const parsed = JSON.parse(price.event_tags);
            tags = Array.isArray(parsed) ? parsed : [];
          } catch {
            tags = price.event_tags
              .split(';')
              .map((tag: string) => tag.trim())
              .filter(Boolean);
          }
        }

        const hasSelectedTag = selectedTags.some((tag) =>
          tags.some((eventTag) => eventTag.toLowerCase() === tag.toLowerCase())
        );
        if (!hasSelectedTag) return false;
      }

      // Date range filter
      if (selectedDateRange && price.event_end_date) {
        const endDate = new Date(price.event_end_date);
        const now = new Date();
        const daysDiff = Math.ceil(
          (endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );

        switch (selectedDateRange) {
          case '1day':
            if (daysDiff > 1) return false;
            break;
          case '7days':
            if (daysDiff > 7) return false;
            break;
          case '1month':
            if (daysDiff > 30) return false;
            break;
        }
      }

      return true;
    });
  }, [prices, searchQuery, priceRange, selectedTags, selectedDateRange]);

  // Helper functions for filters
  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setPriceRange([0, 1]);
    setSelectedTags([]);
    setSelectedDateRange(null);
  };

  const hasActiveFilters =
    searchQuery ||
    priceRange[0] > 0 ||
    priceRange[1] < 1 ||
    selectedTags.length > 0 ||
    selectedDateRange !== null;

  // Loading skeleton similar to PositionsDashboard
  if (isLoading) {
    return (
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="overflow-hidden border border-gray-200 rounded bg-white"
      >
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Market Prices</h2>
          <p className="text-sm text-gray-600 mt-1">
            Live prices for all active prediction markets
          </p>
        </div>

        {/* Table Header */}
        <div className="border-b border-gray-200 bg-gray-50 py-3 px-4 grid grid-cols-4 gap-4">
          <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-5 bg-gray-200 rounded animate-pulse"></div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-gray-200 bg-white">
          {Array(5)
            .fill(0)
            .map((_, i) => (
              <div
                key={i}
                className="py-3 px-4 grid grid-cols-4 gap-4 items-center"
              >
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
                  <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                </div>
                <div className="flex flex-col space-y-1">
                  <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                </div>
                <div className="flex flex-col space-y-1 items-end">
                  <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-2 w-20 bg-gray-100 rounded animate-pulse"></div>
                </div>
                <div className="flex flex-col space-y-1 items-end">
                  <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-2 w-20 bg-gray-100 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mx-auto"></div>
        </div>
      </motion.div>
    );
  }

  if (isError || prices.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, delay: 0.3 }}
      className="bg-white rounded border border-gray-200 overflow-hidden"
    >
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">Market Prices</h2>
        <p className="text-sm text-gray-600 mt-1">
          Prices for all active prediction markets, updated every 15 minutes.
        </p>
      </div>

      <div className="p-6">
        {/* Filters Section */}
        <div className="space-y-4 mb-6">
          {/* All filters in one row on desktop */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            {/* Search Box */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search markets, events, outcomes, or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10 h-9 text-sm border-gray-200 focus:border-[#191919] focus-visible:outline-none focus-visible:ring-0"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>

            {/* Price Range Slider */}
            <div className="flex items-center gap-2 lg:min-w-[200px]">
              <span className="text-xs font-medium text-gray-700 whitespace-nowrap">
                Price
              </span>
              <div className="flex-1">
                <Slider.Root
                  className="relative flex items-center select-none touch-none w-full h-5"
                  value={[priceRange[0], priceRange[1]]}
                  min={0}
                  max={1}
                  step={0.01}
                  onValueChange={(values) =>
                    setPriceRange([values[0], values[1]])
                  }
                  aria-label="Price Range"
                >
                  <Slider.Track className="bg-gray-200 relative grow rounded-full h-[3px]">
                    <Slider.Range className="absolute bg-[#191919] rounded-full h-full" />
                  </Slider.Track>
                  <Slider.Thumb
                    className="block w-4 h-4 bg-white border-2 border-[#191919] rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#191919]/50 focus:border-[#191919]"
                    aria-label="Min price"
                  />
                  <Slider.Thumb
                    className="block w-4 h-4 bg-white border-2 border-[#191919] rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#191919]/50 focus:border-[#191919]"
                    aria-label="Max price"
                  />
                </Slider.Root>
              </div>
              <span className="text-xs text-gray-500 whitespace-nowrap">
                {(priceRange[0] * 100).toFixed(0)}-
                {(priceRange[1] * 100).toFixed(0)}%
              </span>
            </div>

            {/* Tags and Date Range - Same row on mobile */}
            <div className="flex flex-row gap-2 lg:contents">
              {/* Tag Filters */}
              <div className="flex items-center gap-1 border rounded-lg overflow-hidden">
                {/* <span className="text-xs text-gray-600 px-2">Tags:</span> */}
                {['Politics', 'Crypto', 'Sports'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-2 text-xs font-medium transition-colors ${
                      selectedTags.includes(tag)
                        ? 'bg-gray-50 text-gray-900 border-b-2 border-[#191919]'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Date Range Filters */}
              <div className="flex items-center gap-1 border rounded-lg overflow-hidden">
                <span className="text-xs text-gray-400 px-2">Ends in</span>
                {[
                  { label: '1d', value: '1day' },
                  { label: '7d', value: '7days' },
                  { label: '30d', value: '1month' }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() =>
                      setSelectedDateRange(
                        selectedDateRange === option.value ? null : option.value
                      )
                    }
                    className={`px-3 py-2 text-xs font-medium transition-colors ${
                      selectedDateRange === option.value
                        ? 'bg-gray-50 text-gray-900 border-b-2 border-[#191919]'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Clear Filters Button */}
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="px-3 py-2 text-xs font-medium text-gray-600 hover:text-gray-800 transition-colors lg:ml-auto"
              >
                Clear all
              </button>
            )}
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredPrices}
          sorting={sorting}
          onSortingChange={setSorting}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
        />
      </div>

      <div className="p-4 bg-gray-50 border-t border-gray-200">
        <Link
          href="/markets"
          className="text-sm text-off-black hover:text-off-black font-medium flex items-center justify-center"
        >
          View all markets →
        </Link>
      </div>
    </motion.div>
  );
}
