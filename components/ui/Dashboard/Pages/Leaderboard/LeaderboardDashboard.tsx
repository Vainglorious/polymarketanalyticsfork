'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/Card';
import { DataTable } from '@/components/ui/Dashboard/Charts/DataTable';
import { Tables } from '@/types_db';
import {
  columns as traderPnlColumns,
  TraderPnlItem
} from '@/components/ui/Dashboard/Pages/Leaderboard/LeaderboardColumns';
import TraderFilter from '@/components/ui/Dashboard/Filters/TraderFilter';
import { Citations } from '@/components/ui/Dashboard/Common/Citations';
import SearchBar from '@/components/ui/Dashboard/Filters/SearchBar';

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
  handleStripeCheckout: (price: Price) => Promise<void>;
  priceIdLoading: string | undefined;
  eventId?: string;
}

// Add rank to the TraderPnlItem type
type ExtendedTraderPnlItem = TraderPnlItem & {
  rank: number;
};

const getTraders = async (query: string) => {
  const res = await fetch('/api/traders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query })
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  return data.data.map((item: { trader_name: string; trader_id: string }) => ({
    trader_name: item.trader_name,
    trader_id: item.trader_id
  }));
};

export function LeaderboardDashboard({
  subscription,
  products,
  handleStripeCheckout,
  priceIdLoading,
  eventId
}: MarketsDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Update the state type to include rank
  const [traderPnlItems, setTraderPnlItems] = useState<ExtendedTraderPnlItem[]>(
    []
  );
  const [isLoadingTraderPnl, setIsLoadingTraderPnl] = useState(true);

  const [traderPnlSorting, setTraderPnlSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);

  const [selectedTrader, setSelectedTrader] = useState<string | null>(
    () => searchParams.get('trader') || null
  );

  const [traderNames, setTraderNames] = useState<
    Array<{ trader_name: string; trader_id: string }>
  >([]);
  const [isLoadingTraders, setIsLoadingTraders] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingTraderPnl(true);
      try {
        const traderPnlData = await getTraderPnlData();
        // Sort and add rank before setting the state
        const rankedData = traderPnlData.data
          .sort(
            (a: TraderPnlItem, b: TraderPnlItem) =>
              b.overall_gain_usd - a.overall_gain_usd
          )
          .map((item: TraderPnlItem, index: number) => ({
            ...item,
            rank: index + 1 // Store the rank with the item
          }));
        setTraderPnlItems(rankedData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoadingTraderPnl(false);
      }
    };

    fetchData();
  }, []);

  const getTraderPnlData = async () => {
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

  const isSubscribed = !!subscription;

  const traders = useMemo(() => {
    const uniqueTraders = new Set(
      traderPnlItems
        .filter((item) => !item.trader_name.startsWith('0x'))
        .map((item) => item.trader_name)
    );
    return Array.from(uniqueTraders);
  }, [traderPnlItems]);

  const handleSearch = useCallback(async (query: string) => {
    if (query.length >= 3) {
      setIsLoadingTraders(true);
      try {
        const tradersData = await getTraders(query);
        setTraderNames(tradersData);
      } catch (error) {
        console.error('Error fetching traders:', error);
      } finally {
        setIsLoadingTraders(false);
      }
    } else {
      setTraderNames([]);
    }
  }, []);

  const handleTraderSelect = useCallback(
    (traderName: string, traderId: string) => {
      setSelectedTrader(traderName);
      const newSearchParams = new URLSearchParams(searchParams);
      if (traderName) {
        newSearchParams.set('trader', traderName);
      } else {
        newSearchParams.delete('trader');
      }
      router.push(`/leaderboard?${newSearchParams.toString()}`, {
        scroll: false
      });
    },
    [router, searchParams]
  );

  const filteredTraderPnlItems = useMemo(() => {
    return traderPnlItems.filter((item) => {
      const traderMatch =
        !selectedTrader || item.trader_name === selectedTrader;
      return traderMatch;
    });
  }, [traderPnlItems, selectedTrader]);

  return (
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#1652F0' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6">
              <div className="flex flex-col">
                <h1 className="text-3xl font-bold text-white mb-2 sm:mb-0">
                  Leaderboard
                </h1>
                <p className="text-xl text-muted-foreground font-light my-4 text-white">
                  Biggest winners & losers by overall profit and loss on
                  Polymarket.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Citations />

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            {/* Add Trader Filter */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
                    Traders:
                  </label>
                  <SearchBar
                    onSearch={handleSearch}
                    onSelect={handleTraderSelect}
                    isLoading={isLoadingTraders}
                    traders={traderNames}
                    isSubscribed={true}
                    selectedTraderName={selectedTrader || ''}
                    isHomePage={false}
                  />
                </div>
              </div>
            </div>

            {isLoadingTraderPnl ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-blue-500" />
              </div>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Traders by Overall PnL</CardTitle>
                </CardHeader>
                <CardContent>
                  <DataTable
                    columns={traderPnlColumns}
                    data={filteredTraderPnlItems} // Use filtered items instead of all items
                    sorting={traderPnlSorting}
                    onSortingChange={setTraderPnlSorting}
                    tableType="traderPnl"
                  />
                </CardContent>
                <CardFooter>
                  <div className="text-xs">
                    <i>
                      Note: Traders must have invested at least $1,000 USD to be
                      included.
                    </i>
                  </div>
                </CardFooter>
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default LeaderboardDashboard;
