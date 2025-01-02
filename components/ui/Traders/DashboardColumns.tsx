'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { TraderPnlItem } from '@/lib/utils';

export const DashboardColumns: ColumnDef<TraderPnlItem>[] = [
  {
    id: 'rank',
    header: () => {
      return (
        <div className="text-xs whitespace-normal text-[#e5e5e5] bg-[#060759]">
          Rank
        </div>
      );
    },
    cell: ({ row }) => {
      const rank = row.original.rank;
      const formatted = new Intl.NumberFormat('en-US').format(rank);
      return <div className="text-xs text-[#060759]">{formatted}</div>;
    }
  },
  {
    accessorKey: 'trader_name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] bg-[#060759]"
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
          href={`/traders/${traderId}`}
          className="text-blue-600 hover:text-blue-800 underline text-xs"
        >
          {traderName}
        </a>
      );
    }
  },
  {
    accessorKey: 'total_positions',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] w-full justify-end bg-[#060759]"
        >
          Total Positions
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = row.getValue('total_positions') as number;
      const formatted = new Intl.NumberFormat('en-US').format(value);
      return (
        <div className="text-xs text-[#060759] text-right">{formatted}</div>
      );
    }
  },
  {
    accessorKey: 'active_positions',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] w-full justify-end bg-[#060759]"
        >
          Active Positions
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = row.getValue('active_positions') as number;
      const formatted = new Intl.NumberFormat('en-US').format(value);
      return (
        <div className="text-xs text-[#060759] text-right">{formatted}</div>
      );
    }
  },
  {
    accessorKey: 'total_current_value',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] w-full justify-end bg-[#060759]"
        >
          Current Value
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(
        parseFloat(row.getValue('total_current_value'))
      );
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div className="text-xs text-[#060759] text-right">{formatted}</div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = parseFloat(rowA.getValue(columnId));
      const b = parseFloat(rowB.getValue(columnId));
      return a - b;
    }
  },
  {
    accessorKey: 'overall_gain',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] w-full justify-end bg-[#060759]"
        >
          Overall PnL (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(parseFloat(row.getValue('overall_gain')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div
          className={`text-xs font-medium text-right ${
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
