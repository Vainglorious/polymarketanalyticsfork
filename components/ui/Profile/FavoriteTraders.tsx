import { useMarketData } from '@/context/MarketDataContext';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '@/components/ui/Traders/DashboardColumns';
import { Loader2 } from 'lucide-react';

export function FavoriteTraders() {

  const { traderPnlQuery, updateFavorite } = useMarketData();
  const { data: traderData = [], isLoading, isError } = traderPnlQuery();
  const favoriteTraders = traderData.filter(trader => trader.isFavorite);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
      </div>
    );
  }

  if (favoriteTraders.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No favorite traders yet
      </div>
    );
  }

  return (
    <div className="p-6 rounded-lg w-full">
      <DataTable
        columns={DashboardColumns}
        data={favoriteTraders}
      />
    </div>
  );
} 