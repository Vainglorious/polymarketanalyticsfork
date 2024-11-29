'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Item } from '@/components/ui/Dashboard/Pages/Traders/TradersDashboard';

export const TraderColumns: ColumnDef<Item>[] = [
  {
    accessorKey: 'event_title',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-white hover:bg-[#1142C5] bg-[#1652F0]"
        >
          Event
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const eventTitle = row.getValue('event_title') as string;
      const eventId = row.original.event_id;
      return (
        <a
          href={`/markets?event=${eventId}`}
          className="text-xs text-blue-600 hover:underline"
        >
          {eventTitle}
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
          className="text-xs whitespace-normal text-white hover:bg-[#1142C5] bg-[#1652F0]"
        >
          Position
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return <div className="text-xs">{row.getValue('question')}</div>;
    }
  },
  {
    accessorKey: 'current_shares',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-white hover:bg-[#1142C5] bg-[#1652F0]"
        >
          Current Shares
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = Math.round(parseFloat(row.getValue('current_shares')));
      const formatted = new Intl.NumberFormat('en-US').format(value);
      return <div className="text-xs text-right">{formatted}</div>;
    }
  },
  {
    accessorKey: 'current_value',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-white hover:bg-[#1142C5] bg-[#1652F0]"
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
      return <div className="text-xs text-right">{formatted}</div>;
    }
  },
  {
    accessorKey: 'invested_usd',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-white hover:bg-[#1142C5] bg-[#1652F0]"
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
      return <div className="text-xs text-right">{formatted}</div>;
    }
  },
  {
    accessorKey: 'realized_gain_usd',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-white hover:bg-[#1142C5] bg-[#1652F0]"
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
          className="text-xs whitespace-normal text-white hover:bg-[#1142C5] bg-[#1652F0]"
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
    },
    sortingFn: (rowA, rowB) => {
      const a = parseFloat(rowA.getValue('unrealized_gain_usd'));
      const b = parseFloat(rowB.getValue('unrealized_gain_usd'));
      return a - b;
    }
  },
  {
    accessorKey: 'overall_gain_usd',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-white hover:bg-[#1142C5] bg-[#1652F0]"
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
