'use client';

import { useState } from 'react';
import { DataTable } from '@/components/ui/Charts/DataTable';
import SavedMarketViews from './SavedMarketViews';
import FavoritesMarkets from './FavoriteMarkets';
import FavoritePrices from './FavoritePrices';
import { Dashboard as PricesDashboard } from '@/components/ui/Prices/Dashboard';
import { type SavedMarketView } from './SavedMarketViews';
import { Loader2 } from 'lucide-react';
import { useMarketData } from '@/context/MarketDataContext';

export default function ProfileDashboard() {
  const { isLoading } = useMarketData();
  const [savedMarketViews] = useState<SavedMarketView[]>([
    {
      name: 'Upcoming Markets',
      filters: {
        status: 'active',
        sort: 'start_date_asc'
      }
    },
    {
      name: 'Ending Soon',
      filters: {
        status: 'active',
        sort: 'end_date_asc'
      }
    },
    {
      name: 'Recently Closed',
      filters: {
        status: 'closed',
        sort: 'end_date_desc'
      }
    }
  ]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-32 w-32 animate-spin text-[#1652f0]" />
      </div>
    );
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid gap-8">
        <div>
          <h2 className="text-2xl font-bold mb-4">Favorite Markets</h2>
          <FavoritesMarkets/>
        </div>
        
        <div>
          <h2 className="text-2xl font-bold mb-4">Favorite Prices</h2>
          <FavoritePrices />
        </div>
        
        <div>
          <h2 className="text-2xl font-bold mb-4">Saved Market Views</h2>
          {/* <DataTable
            columns={SavedMarketViews()}
            data={savedMarketViews}
          /> */}
        </div>
      </div>
    </section>
  );
} 