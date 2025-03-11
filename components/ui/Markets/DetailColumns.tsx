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
        traderName.length > 15
          ? `${traderName.slice(0, 3)}...${traderName.slice(-3)}`
          : traderName;
      return (
        <a href={`/traders/${traderId}`} className={tableStyles.cell.link}>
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
      const amount = Math.round(parseFloat(row.getValue('current_value')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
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
        <div className="text-right flex justify-end">
          <span
            className={`${tableStyles.pnlBadge(amount)} tabular-nums flex justify-end w-full`}
          >
            <span className="mr-auto">$</span>
            <span>{formatted.replace('$', '')}</span>
          </span>
        </div>
      );
    }
  }
  // {
  //   accessorKey: 'overall_gain_usd',
  //   header: ({ column }) => {
  //     return (
  //       <Button
  //         onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
  //         className={tableStyles.headerButtonEnd}
  //       >
  //         Overall PnL (USD)
  //         <ArrowUpDown className="ml-2 h-4 w-4" />
  //       </Button>
  //     );
  //   },
  //   cell: ({ row }) => {
  //     const amount = Math.round(parseFloat(row.getValue('overall_gain_usd')));
  //     const formatted = new Intl.NumberFormat('en-US', {
  //       style: 'currency',
  //       currency: 'USD',
  //       maximumFractionDigits: 0
  //     }).format(amount);
  //     return (
  //       <div className="text-right flex justify-end">
  //         <span
  //           className={`${tableStyles.pnlBadge(amount)} tabular-nums flex justify-end w-full`}
  //         >
  //           <span className="mr-auto">$</span>
  //           <span>{formatted.replace('$', '')}</span>
  //         </span>
  //       </div>
  //     );
  //   }
  // }
];
