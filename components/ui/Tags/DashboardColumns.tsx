import { ColumnDef } from '@tanstack/react-table';
import { formatNumber } from '@/lib/utils';
import { Button } from '@/components/ui/Button/Button';
import { ArrowUpDown } from 'lucide-react';
import { tableStyles } from '@/lib/table-styles';

interface TagStats {
  tag: string;
  market_count: number;
  total_volume: number;
}

export const DashboardColumns: ColumnDef<TagStats>[] = [
  {
    accessorKey: 'tag',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Tag
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex items-center">
          <a
            href={`/tags/${encodeURIComponent(row.getValue('tag'))}`}
            className={`${tableStyles.cell.link} break-words whitespace-normal max-w-xl text-sm`}
          >
            {row.getValue('tag')}
          </a>
        </div>
      );
    }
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
    ),
    sortingFn: (rowA, rowB, columnId) => {
      const a = rowA.getValue(columnId) as number;
      const b = rowB.getValue(columnId) as number;
      return a - b;
    }
  },
  {
    accessorKey: 'total_volume',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={`${tableStyles.headerButtonEnd} justify-end`}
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
        ${formatNumber(Math.round(row.getValue('total_volume')))}
      </div>
    ),
    sortingFn: (rowA, rowB, columnId) => {
      const a = rowA.getValue(columnId) as number;
      const b = rowB.getValue(columnId) as number;
      return a - b;
    }
  }
];
