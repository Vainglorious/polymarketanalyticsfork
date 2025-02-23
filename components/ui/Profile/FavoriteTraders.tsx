'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { tableStyles } from '@/lib/table-styles';

export interface FavoriteTrader {
  id: string;
  name: string;
  rank: number;
  total_positions: number;
  active_positions: number;
  current_value: number;
  overall_pnl: number;
}

const FavoriteTraders: ColumnDef<FavoriteTrader>[] = [
  {
    accessorKey: 'rank',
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
      const rank = row.getValue('rank') as number;
      const formatted = new Intl.NumberFormat('en-US').format(rank);
      return (
        <div className={`${tableStyles.cell.base} tabular-nums`}>
          #{formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'name',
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
      const traderId = row.original.id;
      const traderName = row.original.name;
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
          className={tableStyles.headerButton}
        >
          Total Positions
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const totalPositions = row.getValue('total_positions') as number;
      return (
        <div className={`${tableStyles.cell.base} tabular-nums`}>
          {totalPositions.toLocaleString()}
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
          className={tableStyles.headerButton}
        >
          Active Positions
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const activePositions = row.getValue('active_positions') as number;
      return (
        <div className={`${tableStyles.cell.base} tabular-nums`}>
          {activePositions.toLocaleString()}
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
          className={tableStyles.headerButton}
        >
          Current Value
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const currentValue = row.getValue('current_value') as number;
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(currentValue);
      return (
        <div className={`${tableStyles.cell.base} tabular-nums`}>
          {formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'overall_pnl',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Overall PnL (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const pnl = row.getValue('overall_pnl') as number;
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(pnl);
      return (
        <div className={`${tableStyles.cell.base} tabular-nums ${
          pnl >= 0 ? 'text-green-600' : 'text-red-600'
        }`}>
          {formatted}
        </div>
      );
    }
  }
];

export default FavoriteTraders; 