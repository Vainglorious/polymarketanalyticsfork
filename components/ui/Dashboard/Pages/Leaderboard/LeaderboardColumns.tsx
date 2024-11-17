'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';

export type TraderPnlItem = {
  trader: string;
  trader_name: string;
  overall_gain_usd: number;
  rank: number; // Add this line
};

export const columns: ColumnDef<TraderPnlItem>[] = [
  {
    id: 'rank',
    header: () => {
      return (
        <div className="text-xs whitespace-normal bg-white text-black ml-2">
          Rank
        </div>
      );
    },
    cell: ({ row }) => {
      // Use the stored rank instead of row.index
      return <div className="text-xs text-gray-900">#{row.original.rank}</div>;
    }
  },
  {
    accessorKey: 'trader_name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal bg-white text-black hover:bg-gray-200"
        >
          Trader
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const traderId = row.original.trader;
      const traderName = row.original.trader_name;
      return (
        <a
          href={`https://polymarket.com/profile/${traderId}`}
          className="text-xs text-blue-600 hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          {traderName}
        </a>
      );
    }
  },
  {
    accessorKey: 'overall_gain_usd',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-black hover:bg-gray-200 bg-white"
        >
          Overall PnL (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('overall_gain_usd'));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(amount);
      return (
        <div
          className={`font-medium ${
            amount >= 0 ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {formatted}
        </div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = parseFloat(rowA.getValue(columnId));
      const b = parseFloat(rowB.getValue(columnId));
      return a - b;
    }
  }
];
