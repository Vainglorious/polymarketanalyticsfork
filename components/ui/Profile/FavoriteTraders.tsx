import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '@/components/ui/Traders/DashboardColumns';
import { TraderPnlItem } from '@/utils/types';

interface FavoriteTradersProps {
  traders: TraderPnlItem[];
}

export function FavoriteTraders({ traders }: FavoriteTradersProps) {
  const favoriteTraders = traders.filter(trader => trader.isFavorite);

  if (favoriteTraders.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-primary flex items-center gap-2 mb-2">
        Favorite Traders
      </h2>
      <div className="p-6 rounded-lg w-full">
        <DataTable
          columns={DashboardColumns}
          data={favoriteTraders}
        />
      </div>
    </div>
  );
} 