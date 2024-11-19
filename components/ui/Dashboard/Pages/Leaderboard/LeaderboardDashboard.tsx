'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/Dashboard/Charts/DataTable';
import { Tables } from '@/types_db';
import {
  columns as traderPnlColumns,
  TraderPnlItem
} from '@/components/ui/Dashboard/Pages/Leaderboard/LeaderboardColumns';
import TraderFilter from '@/components/ui/Dashboard/Filters/TraderFilter';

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
    const res = await fetch('/api/trader-pnl', {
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

  const handleTraderSelect = useCallback(
    (trader: string | null) => {
      setSelectedTrader(trader);
      const newSearchParams = new URLSearchParams(searchParams);
      if (trader) {
        newSearchParams.set('trader', trader);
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
                <hr className="my-4 full-width" />
                <p className="text-md text-white mt-4">
                  <a
                    href="https://www.wsj.com/finance/trump-odds-polymarket-election-betting-whale-3d94bed3"
                    className="text-white"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className=" mr-1">Cited by</span>{' '}
                    <img
                      src="/WSJ_Logo.svg"
                      className="h-4 inline-block"
                      alt="Wall Street Journal"
                    />{' '}
                  </a>
                  <a
                    href="https://www.coindesk.com/markets/2024/11/06/polymarket-resolves-presidential-election-contract/"
                    className="text-white"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="/coindesk.svg"
                      className="h-4 inline-block"
                      alt="CoinDesk"
                    />{' '}
                  </a>
                </p>{' '}
                <p className="text-xs text-white mt-4">
                  <a
                    href="https://goldsky.com"
                    className="text-white"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className=" mr-1">Powered by</span>{' '}
                    <img
                      src="https://goldsky.com/images/favicon.svg"
                      className="h-4 w-4 inline-block"
                      alt="Goldsky"
                    />{' '}
                    GOLDSKY
                  </a>
                </p>{' '}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            {/* Add Trader Filter */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <div>
                <TraderFilter
                  traders={traders}
                  selectedTrader={selectedTrader}
                  onSelect={handleTraderSelect}
                />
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
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default LeaderboardDashboard;
