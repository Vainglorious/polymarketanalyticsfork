'use client';

import React, { useEffect, useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { Tables } from '@/types_db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/Dashboard/Charts/DataTable';
import { Citations } from '@/components/ui/Dashboard/Common/Citations';
import { marketStatsColumns } from './MarketStatsColumns';
import type { MarketStats } from '@/app/api/market-stats/route';
import { Loader2 } from 'lucide-react';
import { Item } from '@/lib/utils';

type Price = Tables<'prices'>;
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
}

export function MarketsDashboard({
  subscription,
  products
}: MarketsDashboardProps) {
  const [marketStats, setMarketStats] = useState<MarketStats[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'trader_ct', desc: true }
  ]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchMarketStats = async () => {
      setIsLoadingStats(true);
      try {
        const response = await fetch('/api/market-stats', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) {
          throw new Error('Failed to fetch market stats');
        }
        const data = await response.json();
        setMarketStats(data.data);
      } catch (error) {
        console.error('Error fetching market stats:', error);
      } finally {
        setIsLoadingStats(false);
      }
    };

    fetchMarketStats();
  }, []);

  const filteredMarketStats = React.useMemo(() => {
    if (!searchQuery) return marketStats;

    return marketStats.filter((market) =>
      market.question.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [marketStats, searchQuery]);

  const handleMarketSelect = (marketTitle: string) => {
    setSearchQuery(marketTitle);
  };

  return (
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#1652F0' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6">
              <div className="flex flex-col">
                <h1 className="text-3xl font-bold text-white mb-2 sm:mb-0">
                  Market Statistics
                </h1>
                <p className="text-xl text-muted-foreground font-light my-4 text-white">
                  Overview of all markets on Polymarket
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Citations />

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {isLoadingStats ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-blue-500" />
              </div>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>All Markets</CardTitle>
                  <div className="mt-4 pt-4">
                    <input
                      type="search"
                      placeholder="Search markets..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full max-w-sm px-3 py-2 border rounded-md"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <DataTable
                    columns={marketStatsColumns}
                    data={filteredMarketStats}
                    sorting={sorting}
                    onSortingChange={setSorting}
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default MarketsDashboard;
