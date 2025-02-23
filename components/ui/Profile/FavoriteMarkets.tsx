'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { tableStyles } from '@/lib/table-styles';
import { DataTable } from '@/components/ui/Charts/DataTable';

export interface FavoriteMarket {
  id: string;
  name: string;
  volume: number;
  liquidity: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'closed';
  tags: string[];
}

const FavoriteMarketColumns: ColumnDef<FavoriteMarket>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Market
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const marketId = row.original.id;
      const marketName = row.original.name;
      return (
        <a href={`/markets/${marketId}`} className={tableStyles.cell.link}>
          {marketName}
        </a>
      );
    }
  },
  {
    accessorKey: 'startDate',
    header: 'Start Date',
    cell: ({ row }) => {
      const date = new Date(row.getValue('startDate'));
      return (
        <div className={tableStyles.cell.base}>
          {date.toLocaleDateString()}
        </div>
      );
    }
  },
  {
    accessorKey: 'endDate',
    header: 'End Date',
    cell: ({ row }) => {
      const date = new Date(row.getValue('endDate'));
      return (
        <div className={tableStyles.cell.base}>
          {date.toLocaleDateString()}
        </div>
      );
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status');
      return (
        <div className={`${tableStyles.cell.base} ${
          status === 'active' ? 'text-green-600' : 'text-red-600'
        }`}>
          {status as string}
        </div>
      );
    }
  },
  {
    accessorKey: 'volume',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Volume
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const volume = row.getValue('volume') as number;
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(volume);
      return (
        <div className={`${tableStyles.cell.base} tabular-nums`}>
          {formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'liquidity',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Liquidity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const liquidity = row.getValue('liquidity') as number;
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(liquidity);
      return (
        <div className={`${tableStyles.cell.base} tabular-nums`}>
          {formatted}
        </div>
      );
    }
  },
  {
    accessorKey: 'tags',
    header: 'Tags',
    cell: ({ row }) => {
      const tags = row.getValue('tags') as string[];
      return (
        <div className={tableStyles.cell.base}>
          {tags.slice(0, 3).map((tag, index) => (
            <span
              key={index}
              className="bg-gray-100 text-gray-800 text-xs font-medium mr-1 px-2.5 py-0.5 rounded"
            >
              {tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className="text-gray-500 text-xs">+{tags.length - 3}</span>
          )}
        </div>
      );
    }
  }
];

export default function FavoriteMarkets({ markets }: { markets: FavoriteMarket[] }) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Favorite Markets</h2>
      <DataTable
        columns={FavoriteMarketColumns}
        data={markets}
      />
    </div>
  );
} 