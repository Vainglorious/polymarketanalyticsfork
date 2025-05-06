'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { GroupedMarketStats } from '@/app/api/markets-grouped/route';
import { usePolymarketData } from '@/context/DataContext';
import { Loader2 } from 'lucide-react';
import { MarketsTable } from './MarketsTable';
import { usePrivy } from '@privy-io/react-auth';
import { useRouter, useSearchParams } from 'next/navigation';

export function Dashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { authenticated, login } = usePrivy();

  const { groupedMarketQuery } = usePolymarketData();
  const { data: rawMarketData = [], isLoading } = groupedMarketQuery(true);

  if (isLoading && rawMarketData.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-3">
      <MarketsTable
        rawMarketData={rawMarketData}
        isLoading={isLoading}
        manageUrlState={true}
      />
    </section>
  );
}

export default Dashboard;
