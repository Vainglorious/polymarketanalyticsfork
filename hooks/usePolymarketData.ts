import { useQuery, useQueryClient } from '@tanstack/react-query';

export function usePolymarketData(
  searchQuery: string,
  sorting: string,
  pnlRange: [number, number],
  activePositionsRange: [number, number],
  totalWinsRange: [number, number],
  totalLossesRange: [number, number],
  winRateRange: [number, number],
  currentValueRange: [number, number]
) {
  const queryClient = useQueryClient();

  const traderPnlQuery = useQuery({
    queryKey: [
      'traderPnl',
      searchQuery,
      sorting,
      pnlRange,
      activePositionsRange,
      totalWinsRange,
      totalLossesRange,
      winRateRange,
      currentValueRange
    ],
    queryFn: async () => {
      const response = await fetch('/api/traders-dashboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          searchQuery,
          sorting,
          pnlRange,
          activePositionsRange,
          totalWinsRange,
          totalLossesRange,
          winRateRange,
          currentValueRange
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch trader PnL data');
      }

      return response.json();
    },
    enabled: true
  });

  return { traderPnlQuery };
}
