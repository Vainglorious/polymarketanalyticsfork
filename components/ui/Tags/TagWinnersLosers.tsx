import React, { useCallback } from 'react';
import { BarChartCard } from '@/components/ui/Charts/BarChartCard';
import { Loader2 } from 'lucide-react';
import { Item } from '@/lib/utils';

interface TagWinnersLosersProps {
  positions: Item[];
  isLoading: boolean;
  tag: string;
}

export function TagWinnersLosers({
  positions,
  isLoading,
  tag
}: TagWinnersLosersProps) {
  const getChartData = useCallback(() => {
    const netByTrader = positions.reduce(
      (
        acc: Record<string, { value: number; trader_id: string }>,
        item: Item
      ) => {
        if (!acc[item.trader_name]) {
          acc[item.trader_name] = { value: 0, trader_id: item.trader_id };
        }
        acc[item.trader_name].value +=
          Number(item.realized_gain_usd) + Number(item.unrealized_gain_usd);
        return acc;
      },
      {} as Record<string, { value: number; trader_id: string }>
    );

    const sortedData = Object.entries(netByTrader).sort(
      (a, b) => Math.abs(b[1].value) - Math.abs(a[1].value)
    );

    const gains = sortedData
      .filter(([_, { value }]) => value > 0)
      .slice(0, 10)
      .map(([trader_name, { value, trader_id }]) => ({
        trader: trader_name,
        value: Number(value.toFixed(2)),
        trader_id: trader_id
      }));

    const losses = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 10)
      .map(([trader_name, { value, trader_id }]) => ({
        trader: trader_name,
        value: Number(Math.abs(value).toFixed(2)),
        trader_id: trader_id
      }));

    return { gains, losses };
  }, [positions]);

  return (
    <>
      <h2 className="text-2xl font-bold mb-4 text-black">Winners & Losers</h2>
      {isLoading ? (
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-orange-500" />
          <p className="text-gray-500 mt-4">Give me 5 seconds...</p>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
          <BarChartCard
            title="Top 10 Winners"
            subtitle="Largest total realized and unrealized profits by trader"
            data={getChartData().gains}
            isLoss={false}
            isMarketDashboard={true}
            selectedEventTitle={`${tag} Markets`}
          />
          <BarChartCard
            title="Top 10 Losers"
            subtitle="Largest total realized and unrealized losses by trader"
            data={getChartData().losses}
            isLoss={true}
            isMarketDashboard={true}
            selectedEventTitle={`${tag} Markets`}
          />
        </div>
      )}
    </>
  );
}
