'use client';

import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from './DashboardColumns';
import { usePolymarketData } from '@/context/DataContext';

export function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [traderPnlSorting, setTraderPnlSorting] = useState<SortingState>([
    { id: 'overall_gain', desc: true }
  ]);

  const { traderPnlQuery, updateFavorite } = usePolymarketData();
  const {
    data: traderPnlData,
    isLoading: isLoadingTraderPnl,
    isError
  } = traderPnlQuery(searchQuery, traderPnlSorting[0]);

  const handleSearch = () => {
    setSearchQuery(inputValue);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <p className="text-red-500 mb-4">
          Failed to load trader data. Please try again later.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-[#1652f0] text-white rounded hover:bg-[#1652f0]/90 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (isLoadingTraderPnl) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
      </div>
    );
  }

  if (!traderPnlData || traderPnlData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <p className="text-gray-500 mb-4">No trader data available.</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-[#1652f0] text-white rounded hover:bg-[#1652f0]/90 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <div className="flex gap-2">
              <input
                type="search"
                placeholder="Search by trader name or ID..."
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setSearchQuery(e.target.value);
                }}
                onKeyPress={handleKeyPress}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:border-[#1652f0]/50 focus:outline-none text-gray-900 text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:w-4 [&::-webkit-search-cancel-button]:h-4 [&::-webkit-search-cancel-button]:bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20fill%3D%22rgb(22%2C%2082%2C%20240)%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22M19%206.41L17.59%205%2012%2010.59%206.41%205%205%206.41%2010.59%2012%205%2017.59%206.41%2019%2012%2013.41%2017.59%2019%2019%2017.59%2013.41%2012z%22%2F%3E%3C%2Fsvg%3E')] [&::-webkit-search-cancel-button]:bg-contain [&::-webkit-search-cancel-button]:cursor-pointer"
              />
              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-[#1652f0] text-white text-sm font-medium rounded-lg hover:bg-[#1652f0]/90 focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>
      <DataTable
        columns={DashboardColumns}
        data={traderPnlData}
        sorting={traderPnlSorting}
        onSortingChange={setTraderPnlSorting}
      />
      <div className="text-xs italic text-gray-500 mt-4">
        Showing {traderPnlData?.length || 0} results{' '}
        {searchQuery && 'matching your search'}
      </div>
    </section>
  );
}

export default Dashboard;
