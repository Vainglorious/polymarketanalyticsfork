'use client';

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from './DashboardColumns';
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
    const res = await fetch('/api/traders-dashboard', {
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
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isLoadingTraderPnl ? (
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
          <div className="text-gray-500 mt-4 italic">
            Takes ~10 seconds to load all 700k+ traders...
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <input
                  type="search"
                  placeholder="Search traders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 focus:border-[#1652f0]/50 focus:outline-none text-gray-900 text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:w-4 [&::-webkit-search-cancel-button]:h-4 [&::-webkit-search-cancel-button]:bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20fill%3D%22rgb(22%2C%2082%2C%20240)%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M19%206.41L17.59%205%2012%2010.59%206.41%205%205%206.41%2010.59%2012%205%2017.59%206.41%2019%2012%2013.41%2017.59%2019%2019%2017.59%2013.41%2012z%22%2F%3E%3C%2Fsvg%3E')] [&::-webkit-search-cancel-button]:bg-contain [&::-webkit-search-cancel-button]:cursor-pointer"
                />
              </div>
            </div>
          </div>
          <DataTable
            columns={DashboardColumns}
            data={processedTraderPnlItems}
            sorting={traderPnlSorting}
            onSortingChange={setTraderPnlSorting}
            tableType="traderPnl"
          />
          <div className="text-xs italic text-gray-500 mt-4">
            Showing first 1,000 results {searchQuery && 'matching your search'}
          </div>
        </div>
      )}
    </section>
  );
}

export default Dashboard;
