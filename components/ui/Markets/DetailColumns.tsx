'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Item } from '@/utils/types';
import { tableStyles } from '@/lib/table-styles';

export const DetailColumns: ColumnDef<Item>[] = [
  {
    accessorKey: 'trader_name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Trader
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const traderName = row.getValue('trader_name') as string;
      const traderId = row.original.trader_id;
      const displayName =
        traderName.length > 18
          ? `${traderName.slice(0, 4)}...${traderName.slice(-4)}`
          : traderName;
      return (
        <a href={`/traders/${traderId}`} className={tableStyles.cell.link}>
          {displayName}
        </a>
      );
    }
  },
  {
    accessorKey: 'event_title',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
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
        <a href={`/markets/${eventId}`} className={tableStyles.cell.link}>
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
          className={tableStyles.headerButton}
        >
          Position
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className={tableStyles.cell.base}>{row.getValue('question')}</div>
      );
    }
  },
  {
    accessorKey: 'current_shares',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButtonEnd}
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
        <div className={`${tableStyles.cell.base} text-right tabular-nums`}>
          {formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'current_value',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButtonEnd}
        >
          Current Value
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('current_value'));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount);
      return (
        <div
          className={`${tableStyles.cell.base} text-right tabular-nums flex justify-end`}
        >
          <span className="mr-auto">$</span>
          <span>{formatted.replace('$', '')}</span>
        </div>
      );
    }
  },
  {
    accessorKey: 'invested_usd',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButtonEnd}
        >
          Invested
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('invested_usd'));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount);
      return (
        <div
          className={`${tableStyles.cell.base} text-right tabular-nums flex justify-end`}
        >
          <span className="mr-auto">$</span>
          <span>{formatted.replace('$', '')}</span>
        </div>
      );
    }
  },
  {
    accessorKey: 'realized_gain_usd',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButtonEnd}
        >
          Realized PnL
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('realized_gain_usd'));
      const roundedAmount = Math.round(amount);
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(Math.abs(roundedAmount));

      // Apply color based on the sign of the rounded amount, black if 0
      let colorClass;
      if (roundedAmount < 0) {
        colorClass = 'text-red-600';
      } else if (roundedAmount > 0) {
        colorClass = 'text-green-600';
      } else {
        colorClass = 'text-gray-900'; // Black for zero
      }

      return (
        <div className="text-right flex justify-end">
          <span
            className={`${colorClass} tabular-nums flex justify-end w-full`}
          >
            <span className="mr-auto">{roundedAmount < 0 ? '-$' : '$'}</span>
            <span>{formatted.replace('$', '')}</span>
          </span>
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
          className={tableStyles.headerButtonEnd}
        >
          Unrealized PnL
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('unrealized_gain_usd'));
      const roundedAmount = Math.round(amount);
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(Math.abs(roundedAmount));

      // Apply color based on the sign of the rounded amount, black if 0
      let colorClass;
      if (roundedAmount < 0) {
        colorClass = 'text-red-600';
      } else if (roundedAmount > 0) {
        colorClass = 'text-green-600';
      } else {
        colorClass = 'text-gray-900'; // Black for zero
      }

      return (
        <div className="text-right flex justify-end">
          <span
            className={`${colorClass} tabular-nums flex justify-end w-full`}
          >
            <span className="mr-auto">{roundedAmount < 0 ? '-$' : '$'}</span>
            <span>{formatted.replace('$', '')}</span>
          </span>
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
          className={tableStyles.headerButtonEnd}
        >
          Overall PnL
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('overall_gain_usd'));
      const roundedAmount = Math.round(amount);
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(Math.abs(roundedAmount));

      // Apply color based on the sign of the rounded amount, black if 0
      let colorClass;
      if (roundedAmount < 0) {
        colorClass = 'text-red-600';
      } else if (roundedAmount > 0) {
        colorClass = 'text-green-600';
      } else {
        colorClass = 'text-gray-900'; // Black for zero
      }

      return (
        <div className="text-right flex justify-end">
          <span
            className={`${colorClass} tabular-nums flex justify-end w-full`}
          >
            <span className="mr-auto">{roundedAmount < 0 ? '-$' : '$'}</span>
            <span>{formatted.replace('$', '')}</span>
          </span>
        </div>
      );
    }
  }
];
