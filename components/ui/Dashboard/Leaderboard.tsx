'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Loader2 } from 'lucide-react';
import { DataTable } from './data-table';
import { columns } from './columns';
import { Tables } from '@/types_db';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import SearchBar from '@/components/ui/Dashboard/SearchBar';
import TraderFilter from '@/components/ui/Dashboard/TraderFilter';
import { SortingState } from '@tanstack/react-table';
import { Button } from '../Button/Button';

type Price = Tables<'prices'>;

export interface Item {
  trader: string;
  trader_name: string;
  event_title: string;
  event_slug: string;
  current_shares: number;
  current_value: number;
  invested_usd: number;
  realized_gain_usd: number;
  unrealized_gain_usd: number;
  overall_gain_usd: number;
  question: string;
}

const getData = async () => {
  const res = await fetch('/api/leaderboard', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    }
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  return data;
};

type Subscription = Tables<'subscriptions'>;
type Product = Tables<'products'>;
type ProductWithPrices = Product & { prices: Price[] };
interface PriceWithProduct extends Price {
  products: Product | null;
}
interface SubscriptionWithProduct extends Subscription {
  prices: PriceWithProduct | null;
}

interface MarketsDashboardProps {
  subscription: SubscriptionWithProduct | null;
  products: ProductWithPrices[];
  handleStripeCheckout: (price: Price) => Promise<void>;
  priceIdLoading: string | undefined;
  eventId?: string;
}

export function Leaderboard({
  subscription,
  products,
  handleStripeCheckout,
  priceIdLoading,
  eventId
}: MarketsDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Item[]>([]);
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(true);

  const [sorting, setSorting] = useState<SortingState>([
    { id: 'current_value', desc: true }
  ]);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingMarkets(true);
      try {
        const data = await getData();
        setItems(data.data);
      } catch (error) {
        console.error('Error fetching market data:', error);
      } finally {
        setIsLoadingMarkets(false);
      }
    };

    fetchData();
  }, []);

  const isSubscribed = !!subscription;

  return (
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#1652F0' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6">
              <div className="flex flex-col">
                <h1 className="text-3xl font-bold text-white mb-2 sm:mb-0">
                  Market Scoreboard
                </h1>
                <p className="text-xl text-muted-foreground font-light my-4 text-white">
                  Top winners and losers with realized & unrealized gains/losses
                  for every market on Polymarket.
                </p>
                <p className="text-xs text-white italic mt-4">
                  <a
                    href="https://goldsky.com"
                    className="text-white"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Powered by{' '}
                    <img
                      src="https://goldsky.com/images/favicon.svg"
                      className="h-4 w-4 inline-block"
                      alt="Goldsky"
                    />{' '}
                    Goldsky
                  </a>
                  .
                </p>{' '}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`/markets?event=903193`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    Presidential Election Winner
                  </a>
                  <a
                    href={`/markets?event=903216`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    Popular Vote
                  </a>
                </div>
              </div>
            </div>

            {/* Loading state and charts */}
            {isLoadingMarkets ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-blue-500" />
              </div>
            ) : (
              <>
                {/* Data Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>Top 100 Active Positions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DataTable
                      columns={columns}
                      data={items}
                      sorting={sorting}
                      onSortingChange={setSorting}
                    />
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default Leaderboard;
