'use client';

import React, { useState } from 'react';
import { SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Loader2 } from 'lucide-react';
import { PricesColumns } from './PricesColumns';
import { usePolymarketData } from '@/context/DataContext';

export function Dashboard() {
  const { priceQuery } = usePolymarketData();
  const { data: priceData=[], isLoading } = priceQuery;

  const [sorting, setSorting] = useState<SortingState>([
    { id: 'pct_change_1h', desc: true }
  ]);


  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="rounded-xl overflow-hidden">
          <DataTable
            columns={PricesColumns()}
            data={priceData}
            sorting={sorting}
            onSortingChange={setSorting}
            isLoading={isLoading}
          />
        </div>
    </section>
  );
}
