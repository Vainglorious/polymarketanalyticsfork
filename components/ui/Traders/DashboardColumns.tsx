'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { TraderPnlItem } from '@/lib/utils';
import { tableStyles } from '@/lib/table-styles';

export const DashboardColumns: ColumnDef<TraderPnlItem>[] = [
  {
    id: 'rank',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Rank
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const rank = row.original.rank;
      const formatted = new Intl.NumberFormat('en-US').format(rank);
      return (
        <div className={`${tableStyles.cell.base} tabular-nums`}>
          {formatted}
        </div>
      );
    }
  },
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
      const traderId = row.original.trader;
      const traderName = row.original.trader_name;
      const displayName =
        traderName.startsWith('0x') && traderName.length >= 16
          ? `${traderName.slice(0, 6)}...${traderName.slice(-4)}`
          : traderName;
      return (
        <a href={`/traders/${traderId}`} className={tableStyles.cell.link}>
          {displayName}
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
          className={tableStyles.headerButtonEnd}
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
        <div className={`${tableStyles.cell.right} tabular-nums`}>
          {formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'active_positions',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButtonEnd}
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
        <div className={`${tableStyles.cell.right} tabular-nums`}>
          {formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'total_current_value',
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
      const amount = Math.round(
        parseFloat(row.getValue('total_current_value'))
      );
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div className="text-right flex justify-end">
          <span
            className={`${tableStyles.cell.right} tabular-nums flex justify-end w-full`}
          >
            <span className="mr-auto">$</span>
            <span>{formatted.replace('$', '')}</span>
          </span>
        </div>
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
          className={tableStyles.headerButtonEnd}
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
        <div className="text-right flex justify-end">
          <span
            className={`${tableStyles.pnlBadge(amount)} tabular-nums flex justify-end w-full`}
          >
            <span className="mr-auto">$</span>
            <span>{formatted.replace('$', '')}</span>
          </span>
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
