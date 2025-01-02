'use client';

import React, { useEffect, useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Citations } from '@/components/ui/Citations';
import { MarketStats } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { DashboardColumns } from './DashboardColumns';

export function Dashboard() {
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

  return (
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#060759' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 pb-1 sm:px-0">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4">
              <div className="flex flex-col">
                <h1 className="text-4xl font-display text-[#e5e5e5] mb-2 sm:mb-0">
                  Markets
                </h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Citations />

      <div className="flex-grow bg-[#e5e5e5]">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
          <div className="px-4 py-0 sm:px-0">
            {isLoadingStats ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-[#060759]" />
              </div>
            ) : (
              <Card>
                <CardHeader>
                  <div className="mt-4 pt-0">
                    <input
                      type="search"
                      placeholder="Search markets..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full max-w-sm px-3 py-2 border border-[#060759] focus:outline-none focus:ring-2 focus:ring-[#060759]"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <DataTable
                    columns={DashboardColumns}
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

export default Dashboard;
