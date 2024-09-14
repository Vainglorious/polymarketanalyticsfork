import { useMemo } from 'react';
import { Item } from '../Dashboard';

export const useFilteredItems = (
  items: Item[],
  selectedTraderName: string | null,
  selectedQuestion: string | null
) => {
  return useMemo(() => {
    return items.filter((item) => {
      const traderMatch =
        selectedTraderName === 'all' ||
        selectedTraderName === null ||
        item.trader_name === selectedTraderName;
      const questionMatch =
        selectedQuestion === 'all' ||
        selectedQuestion === null ||
        item.question === selectedQuestion;
      return traderMatch && questionMatch;
    });
  }, [items, selectedTraderName, selectedQuestion]);
};
