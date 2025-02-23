'use client';

import React, { useEffect, useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { PricesColumns } from './PricesColumns';
import CreatorFilter from '@/components/ui/Filters/CreatorFilter';

interface PriceData {
  event_id: string;
  slug: string;
  market: string;
  sub_market: string;
  outcome: string;
  latest_price: number;
  pct_change_1h: number;
  pct_change_24h: number;
  enddate: string;
  tags: string[];
  icon: string;
  isFavorite?: boolean; // Added favorite state
}

const parseTags = (tags: any): string[] => {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags;
  try {
    const parsed = JSON.parse(tags);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return typeof tags === 'string' ? [tags] : [];
  }
};

export function Dashboard() {
  const [priceData, setPriceData] = useState<PriceData[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'pct_change_1h', desc: true }
  ]);
  const [selectedMarket, setSelectedMarket] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);
  const [selectedOutcome, setSelectedOutcome] = useState<string | null>(null);

  useEffect(() => {
    const fetchPriceData = async () => {
      setIsLoadingData(true);
      try {
        const response = await fetch('/api/prices', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) {
          throw new Error('Failed to fetch price data');
        }
        const data = await response.json();
        setPriceData(
          data.data.map((price: PriceData) => ({
            ...price,
            tags: parseTags(price.tags)
          }))
        );
      } catch (error) {
        console.error('Error fetching price data:', error);
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchPriceData();
  }, []);

  // Reset dependent filters when parent filter changes
  useEffect(() => {
    setSelectedPosition(null);
    setSelectedOutcome(null);
  }, [selectedMarket]);

  useEffect(() => {
    setSelectedOutcome(null);
  }, [selectedPosition]);

  // Get unique values for filters
  const allMarkets = React.useMemo(() => {
    const marketSet = new Set<string>();
    priceData.forEach((price) => {
      if (price.market) {
        marketSet.add(price.market);
      }
    });
    return Array.from(marketSet).sort();
  }, [priceData]);

  const allPositions = React.useMemo(() => {
    const positionSet = new Set<string>();
    priceData.forEach((price) => {
      // Only include positions for the selected market
      if (
        price.sub_market &&
        (!selectedMarket || price.market === selectedMarket)
      ) {
        positionSet.add(price.sub_market);
      }
    });
    return Array.from(positionSet).sort();
  }, [priceData, selectedMarket]);

  const allOutcomes = React.useMemo(() => {
    const outcomeSet = new Set<string>();
    priceData.forEach((price) => {
      // Only include outcomes for the selected market and position
      if (
        price.outcome &&
        (!selectedMarket || price.market === selectedMarket) &&
        (!selectedPosition || price.sub_market === selectedPosition)
      ) {
        outcomeSet.add(price.outcome);
      }
    });
    return Array.from(outcomeSet).sort();
  }, [priceData, selectedMarket, selectedPosition]);

  // Filter data based on selections
  const filteredPriceData = React.useMemo(() => {
    return priceData.filter((price) => {
      const matchesMarket = !selectedMarket || price.market === selectedMarket;
      const matchesPosition =
        !selectedPosition || price.sub_market === selectedPosition;
      const matchesOutcome =
        !selectedOutcome || price.outcome === selectedOutcome;
      return matchesMarket && matchesPosition && matchesOutcome;
    });
  }, [priceData, selectedMarket, selectedPosition, selectedOutcome]);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isLoadingData ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
        </div>
      ) : (
        <div>
          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <CreatorFilter
                  creators={allMarkets}
                  selectedCreator={selectedMarket}
                  onSelect={setSelectedMarket}
                  label="Market"
                />
              </div>
              <div>
                <CreatorFilter
                  creators={allPositions}
                  selectedCreator={selectedPosition}
                  onSelect={setSelectedPosition}
                  label="Position"
                />
              </div>
              <div>
                <CreatorFilter
                  creators={allOutcomes}
                  selectedCreator={selectedOutcome}
                  onSelect={setSelectedOutcome}
                  label="Outcome"
                />
              </div>
            </div>
          </div>
          <DataTable
            columns={PricesColumns}
            data={filteredPriceData}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </div>
      )}
    </section>
  );
}
