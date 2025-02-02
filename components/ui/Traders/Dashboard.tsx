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
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');

  const [traderPnlSorting, setTraderPnlSorting] = useState<SortingState>([
    { id: 'overall_gain', desc: true }
  ]);

  const handleSearch = () => {
    setSearchQuery(inputValue);
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingTraderPnl(true);
      try {
        const traderPnlData = await getTraderPnlData(
          searchQuery,
          traderPnlSorting[0]
        );
        setTraderPnlItems(traderPnlData.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoadingTraderPnl(false);
      }
    };

    fetchData();
  }, [searchQuery, traderPnlSorting]);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getTraderPnlData = async (
    search: string,
    sorting?: { id: string; desc: boolean }
  ) => {
    const res = await fetch('/api/traders-dashboard', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        searchQuery: search,
        sortColumn: sorting?.id || 'overall_gain',
        sortDirection: sorting?.desc ? 'DESC' : 'ASC'
      })
    });
    if (!res.ok) {
      throw new Error(`Network response was not ok: ${res.statusText}`);
    }
    const data = await res.json();
    return data;
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isLoadingTraderPnl ? (
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
        </div>
      ) : (
        <div>
          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <div className="flex gap-2">
                  <input
                    type="search"
                    placeholder="Search traders..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="w-full px-3 py-2 bg-white border border-gray-200 focus:border-[#1652f0]/50 focus:outline-none text-gray-900 text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:w-4 [&::-webkit-search-cancel-button]:h-4 [&::-webkit-search-cancel-button]:bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20fill%3D%22rgb(22%2C%2082%2C%20240)%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M19%206.41L17.59%205%2012%2010.59%206.41%205%205%206.41%2010.59%2012%205%2017.59%206.41%2019%2012%2013.41%2017.59%2019%2019%2017.59%2013.41%2012z%22%2F%3E%3C%2Fsvg%3E')] [&::-webkit-search-cancel-button]:bg-contain [&::-webkit-search-cancel-button]:cursor-pointer"
                  />
                  <button
                    onClick={handleSearch}
                    className="px-4 py-2 bg-[#1652f0] text-white text-sm font-medium rounded hover:bg-[#1652f0]/90 focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50"
                  >
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>
          <DataTable
            columns={DashboardColumns}
            data={traderPnlItems}
            sorting={traderPnlSorting}
            onSortingChange={setTraderPnlSorting}
            tableType="traderPnl"
          />
          <div className="text-xs italic text-gray-500 mt-4">
            Showing {traderPnlItems.length} results{' '}
            {searchQuery && 'matching your search'}
          </div>
        </div>
      )}
    </section>
  );
}

export default Dashboard;
