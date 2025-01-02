'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Item } from '@/lib/utils';

export const DetailColumns: ColumnDef<Item>[] = [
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
      const traderName = row.getValue('trader_name') as string;
      const traderId = row.original.trader;
      const displayName =
        traderName.length > 15
          ? `${traderName.slice(0, 3)}...${traderName.slice(-3)}`
          : traderName;
      return (
        <a
          href={`/traders/${traderId}`}
          className="text-xs text-blue-600 hover:text-blue-800 underline"
        >
          {displayName}
        </a>
      );
    }
  },
  {
    accessorKey: 'question',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] bg-[#060759]"
        >
          Position
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="text-xs text-[#060759]">{row.getValue('question')}</div>
      );
    }
  },
  {
    accessorKey: 'current_shares',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] bg-[#060759]"
        >
          Current Shares
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = Math.round(parseFloat(row.getValue('current_shares')));
      const formatted = new Intl.NumberFormat('en-US').format(value);
      return (
        <div className="text-xs text-right text-[#060759]">{formatted}</div>
      );
    }
  },
  {
    accessorKey: 'current_value',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] bg-[#060759]"
        >
          Current Value
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(parseFloat(row.getValue('current_value')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div className="text-xs text-right text-[#060759]">{formatted}</div>
      );
    }
  },
  {
    accessorKey: 'invested_usd',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] bg-[#060759]"
        >
          Investment (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(parseFloat(row.getValue('invested_usd')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div className="text-xs text-right text-[#060759]">{formatted}</div>
      );
    }
  },
  {
    accessorKey: 'realized_gain_usd',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] bg-[#060759]"
        >
          Realized PnL (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(parseFloat(row.getValue('realized_gain_usd')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div
          className={`text-xs text-right ${amount >= 0 ? 'text-green-600' : 'text-red-600'}`}
        >
          {formatted}
        </div>
      );
    },
    sortingFn: (rowA, rowB) => {
      const a = parseFloat(rowA.getValue('realized_gain_usd'));
      const b = parseFloat(rowB.getValue('realized_gain_usd'));
      return a - b;
    }
  },
  {
    accessorKey: 'unrealized_gain_usd',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] bg-[#060759]"
        >
          Unrealized PnL (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(
        parseFloat(row.getValue('unrealized_gain_usd'))
      );
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div
          className={`text-xs text-right ${amount >= 0 ? 'text-green-600' : 'text-red-600'}`}
        >
          {formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'overall_gain_usd',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] bg-[#060759]"
        >
          Overall PnL (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(parseFloat(row.getValue('overall_gain_usd')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div
          className={`text-xs text-right ${amount >= 0 ? 'text-green-600' : 'text-red-600'}`}
        >
          {formatted}
        </div>
      );
    }
  }
];
