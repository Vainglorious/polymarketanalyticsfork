import { ColumnDef } from '@tanstack/react-table';
import { MarketStats } from '@/lib/utils';
import { formatNumber } from '@/lib/utils';
import { Button } from '@/components/ui/Button/Button';
import { ArrowUpDown } from 'lucide-react';

export const DashboardColumns: ColumnDef<MarketStats>[] = [
  {
    accessorKey: 'event',
    header: () => <span className="text-[#e5e5e5]">Event</span>,
    cell: ({ row }) => {
      const event = row.original;
      return (
        <div className="flex items-center">
          {event.icon && (
            <img
              src={event.icon}
              alt={event.event}
              className="w-6 h-6 mr-2 rounded-full"
            />
          )}
          <a
            href={`/markets/${event.event_id}`}
            className="text-blue-600 hover:text-blue-800 underline text-xs"
          >
            {event.event}
          </a>
        </div>
      );
    }
  },
  {
    accessorKey: 'question',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] w-full justify-start bg-[#060759]"
        >
          Question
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
    accessorKey: 'active',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] w-full justify-start bg-[#060759]"
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <span
        className={`px-2 py-1 rounded-full text-xs ${
          row.original.active
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }`}
      >
        {row.original.active ? 'Active' : 'Closed'}
      </span>
    )
  },
  {
    accessorKey: 'trader_ct',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] w-full justify-end bg-[#060759]"
        >
          Traders
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="text-xs text-right text-[#060759]">
        {formatNumber(row.original.trader_ct)}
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
          className="text-xs whitespace-normal text-[#e5e5e5] hover:bg-[#050648] w-full justify-end bg-[#060759]"
        >
          Volume
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="text-xs text-right text-[#060759]">
        ${formatNumber(Math.round(row.original.total_volume))}
      </div>
    ),
    sortingFn: (rowA, rowB, columnId) => {
      const a = rowA.getValue(columnId) as number;
      const b = rowB.getValue(columnId) as number;
      return a - b;
    }
  }
];
