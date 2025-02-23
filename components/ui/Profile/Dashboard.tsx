'use client';

import { useState } from 'react';
import { DataTable } from '@/components/ui/Charts/DataTable';
import FavoriteTraders from './FavoriteTraders';
import SavedMarketViews from './SavedMarketViews';
import FavoriteMarkets, { FavoriteMarket } from './FavoriteMarkets';
import { 
  type FavoriteTrader,
} from './FavoriteTraders';
import { 
  type SavedMarketView 
} from './SavedMarketViews';

export default function ProfileDashboard() {
  const [favoriteTraders] = useState<FavoriteTrader[]>([
    {
      id: '0x123',
      name: 'Trader1',
      rank: 1,
      total_positions: 50,
      active_positions: 30,
      current_value: 10000,
      overall_pnl: 5000
    },
    {
      id: '0x456',
      name: 'Trader2',
      rank: 2,
      total_positions: 40,
      active_positions: 25,
      current_value: 8000,
      overall_pnl: 3000
    }
  ]);

  const [favoriteMarkets] = useState<FavoriteMarket[]>([
    {
      id: 'market1',
      name: 'ETH/USD',
      volume: 1000000,
      liquidity: 500000,
      startDate: '2023-01-01',
      endDate: '2023-12-31',
      status: 'active',
      tags: ['crypto', 'ETH', 'USD']
    },
    {
      id: 'market2',
      name: 'BTC/USD',
      volume: 2000000,
      liquidity: 1000000,
      startDate: '2023-02-01',
      endDate: '2023-11-30',
      status: 'closed',
      tags: ['crypto', 'BTC', 'USD']
    }
  ]);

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

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid gap-8">
        <div>
          <h2 className="text-2xl font-bold mb-4">Favorite Traders</h2>
          <DataTable
            columns={FavoriteTraders}
            data={favoriteTraders}
          />
        </div>
        
        <FavoriteMarkets markets={favoriteMarkets} />
        
        <div>
          <h2 className="text-2xl font-bold mb-4">Saved Market Views</h2>
          <DataTable
            columns={SavedMarketViews}
            data={savedMarketViews}
          />
        </div>
      </div>
    </section>
  );
} 