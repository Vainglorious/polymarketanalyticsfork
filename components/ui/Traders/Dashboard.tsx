'use client';

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from './DashboardColumns';
import { Citations } from '@/components/ui/Citations';
import { TraderPnlItem, ExtendedTraderPnlItem } from '@/lib/utils';

export function Dashboard() {
  const [traderPnlItems, setTraderPnlItems] = useState<ExtendedTraderPnlItem[]>(
    []
  );
  const [isLoadingTraderPnl, setIsLoadingTraderPnl] = useState(true);

  const [traderPnlSorting, setTraderPnlSorting] = useState<SortingState>([
    { id: 'overall_gain', desc: true }
  ]);

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingTraderPnl(true);
      try {
        const traderPnlData = await getTraderPnlData();
        const rankedData = traderPnlData.data
          .sort(
            (a: TraderPnlItem, b: TraderPnlItem) =>
              b.overall_gain - a.overall_gain
          )
          .map((item: TraderPnlItem, index: number) => ({
            ...item,
            rank: index + 1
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
      },
      body: JSON.stringify({})
    });
    if (!res.ok) {
      throw new Error(`Network response was not ok: ${res.statusText}`);
    }
    const data = await res.json();
    return data;
  };

  const processedTraderPnlItems = React.useMemo(() => {
    let filtered = traderPnlItems;
    if (searchQuery) {
      filtered = traderPnlItems.filter((trader) =>
        trader.trader_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (traderPnlSorting.length > 0) {
      const { id, desc } = traderPnlSorting[0];
      filtered = [...filtered].sort((a, b) => {
        const aValue = a[id as keyof ExtendedTraderPnlItem];
        const bValue = b[id as keyof ExtendedTraderPnlItem];

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return desc ? bValue - aValue : aValue - bValue;
        }

        const aStr = String(aValue).toLowerCase();
        const bStr = String(bValue).toLowerCase();
        return desc ? bStr.localeCompare(aStr) : aStr.localeCompare(bStr);
      });
    }

    return filtered.slice(0, 1000);
  }, [traderPnlItems, searchQuery, traderPnlSorting]);

  return (
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#060759' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 pb-1 sm:px-0 ">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4">
              <div className="flex flex-col">
                <h1 className="text-4xl font-display text-[#e5e5e5] mb-2 sm:mb-0">
                  Traders
                </h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Citations />

      <div className="flex-grow bg-[#e5e5e5]">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
          <div className="px-4 py-0 sm:px-0 ">
            <Card>
              <CardHeader>
                <div className="mt-4 pt-0 flex gap-2">
                  <input
                    type="search"
                    placeholder="Search traders..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full max-w-sm px-3 py-2 border border-[#060759] focus:outline-none focus:ring-2 focus:ring-[#060759]"
                  />
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingTraderPnl ? (
                  <div className="flex justify-center items-center h-64 flex-col">
                    <Loader2 className="h-32 w-32 animate-spin text-[#060759]" />
                    <div className="text-[#060759] mt-4 italic">
                      Takes ~10 seconds to load all 700k+ traders...
                    </div>
                  </div>
                ) : (
                  <>
                    <DataTable
                      columns={DashboardColumns}
                      data={processedTraderPnlItems}
                      sorting={traderPnlSorting}
                      onSortingChange={setTraderPnlSorting}
                      tableType="traderPnl"
                    />
                    <div className="text-xs italic text-gray-500 mt-4">
                      Showing first 1,000 results{' '}
                      {searchQuery && 'matching your search'}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
