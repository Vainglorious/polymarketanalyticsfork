'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import Link from 'next/link';
import { tableStyles } from '@/lib/table-styles';
import { formatNumber } from '@/lib/utils';

interface CreatorStats {
  creator_name: string;
  market_count: number;
  total_volume: number;
}

export const CreatorColumns: ColumnDef<CreatorStats>[] = [
  {
    accessorKey: 'creator_name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Creator
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="flex items-center">
        <Link
          href={`/creators/${encodeURIComponent(row.getValue('creator_name'))}`}
          className={`${tableStyles.cell.link} break-words whitespace-normal max-w-xl text-sm`}
        >
          {row.getValue('creator_name')}
        </Link>
      </div>
    )
  },
  {
    accessorKey: 'market_count',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={`${tableStyles.headerButton} justify-end`}
        >
          <div className="flex items-center">
            Markets
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className={tableStyles.cell.right}>
        {formatNumber(row.getValue('market_count'))}
      </div>
    )
  },
  {
    accessorKey: 'total_volume',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={`${tableStyles.headerButton} justify-end`}
        >
          <div className="flex items-center">
            Total Volume
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className={tableStyles.cell.right}>
        ${formatNumber(row.getValue('total_volume'))}
      </div>
    )
  }
];
