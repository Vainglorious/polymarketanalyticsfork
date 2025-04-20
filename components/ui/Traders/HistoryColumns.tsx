import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { tableStyles } from '@/lib/table-styles';

export interface HistoryItem {
  dt: string;
  event_id: string;
  event_title: string;
  position: string;
  day_change: number;
}

export const HistoryColumns: ColumnDef<HistoryItem>[] = [
  {
    accessorKey: 'dt',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue('dt') + 'T00:00:00Z');
      return (
        <div className={tableStyles.cell.base}>
          {date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC'
          })}
        </div>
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
      const eventId = row.original.event_id;
      return (
        <a href={`/markets/${eventId}`} className={tableStyles.cell.link}>
          {row.getValue('event_title')}
        </a>
      );
    }
  },
  {
    accessorKey: 'position',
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
        <div className={tableStyles.cell.base}>{row.getValue('position')}</div>
      );
    }
  },
  {
    accessorKey: 'day_change',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButtonEnd}
        >
          Daily Change
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const change = row.getValue('day_change') as number;
      const roundedChange = Math.round(change);
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(Math.abs(roundedChange));

      // Apply color based on the sign of the rounded change, black if 0
      let colorClass;
      if (roundedChange < 0) {
        colorClass = 'text-red-600';
      } else if (roundedChange > 0) {
        colorClass = 'text-green-600';
      } else {
        colorClass = 'text-gray-900'; // Black for zero
      }

      return (
        <div className="text-right">
          <span className={`${colorClass} tabular-nums`}>
            {roundedChange < 0 ? '-$' : '$'}
            {formatted.replace('$', '')}
          </span>
        </div>
      );
    }
  }
];
