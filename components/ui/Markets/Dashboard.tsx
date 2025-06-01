'use client';

import React from 'react';
import { usePolymarketData } from '@/context/DataContext';
import { MarketsTable } from './MarketsTable';

export function Dashboard() {
  const { groupedMarketQuery } = usePolymarketData();
  const {
    data: rawMarketData = [],
    isLoading,
    isError
  } = groupedMarketQuery(true);

  return (
    <section className="w-full max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-3">
      <MarketsTable
        rawMarketData={rawMarketData}
        isLoading={isLoading}
        isError={isError}
        manageUrlState={true}
      />
    </section>
  );
}

export default Dashboard;
