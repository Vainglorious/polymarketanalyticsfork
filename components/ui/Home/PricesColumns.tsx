import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, TrendingUp, TrendingDown } from 'lucide-react';
import Link from 'next/link';
import { tableStyles } from '@/lib/table-styles';

export interface PriceData {
  event_id: string;
  market_id: string;
  event_title: string;
  market_title: string;
  event_start_date: string;
  event_end_date: string;
  outcome_1_title: string;
  outcome_1_price: number;
  outcome_2_title: string;
  outcome_2_price: number;
  one_day_price_change: number;
  one_day_price_change_pct: number;
  event_tags: string | string[] | null;
  event_icon: string;
  market_icon: string;
  market_volume: number;
}

export const PricesColumns = (): ColumnDef<PriceData>[] => [
  {
    accessorKey: 'market_title',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
        >
          Market
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const price = row.original;
      return (
        <div className="flex items-center min-w-[200px] md:min-w-[300px]">
          {(price.market_icon || price.event_icon) && (
            <img
              src={price.market_icon || price.event_icon}
              alt={price.market_title}
              className="w-8 h-8 mr-2 md:mr-3 rounded-full flex-shrink-0"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
              }}
            />
          )}
          <div className="min-w-0 flex-1">
            <Link
              href={`/markets/${price.event_id}`}
              className={`${tableStyles.cell.link} text-sm`}
              prefetch={false}
            >
              {price.market_title}
            </Link>
            {price.event_title && price.event_title !== price.market_title && (
              <div className="text-xs text-gray-500 mt-0.5">
                {price.event_title}
              </div>
            )}
          </div>
        </div>
      );
    }
  },
  {
    id: 'outcomes',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
        >
          Price
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const price = row.original;
      const percentage1 = price.outcome_1_price * 100;
      const percentage2 = price.outcome_2_price * 100;

      return (
        <div className="min-w-[100px] md:min-w-[160px]">
          <div className="flex items-center justify-between text-xs mb-0.5">
            <span className="text-gray-700">{price.outcome_1_title}</span>
            <span className="text-gray-700">{price.outcome_2_title}</span>
          </div>
          <div className="relative h-5 bg-gray-100 rounded overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full bg-green-500"
              style={{ width: `${percentage1}%` }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-2">
              <span className="text-xs font-medium text-white z-10">
                {percentage1 > 10 ? `${percentage1.toFixed(0)}%` : ''}
              </span>
              <span className="text-xs font-medium text-gray-700 z-10">
                {percentage2 > 10 ? `${percentage2.toFixed(0)}%` : ''}
              </span>
            </div>
          </div>
        </div>
      );
    },
    sortingFn: (rowA, rowB) => {
      const a = rowA.original.outcome_1_price;
      const b = rowB.original.outcome_1_price;
      return a - b;
    }
  },
  {
    accessorKey: 'one_day_price_change',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            24h
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row, table }) => {
      const change = row.original.one_day_price_change;
      const changePct = row.original.one_day_price_change_pct;
      const isPositive = change > 0;

      // Calculate percentage for bar
      const allRows = table.getRowModel().rows;
      const maxChange = Math.max(
        ...allRows.map((r) => Math.abs(r.original.one_day_price_change))
      );
      const percentage =
        maxChange > 0 ? (Math.abs(change) / maxChange) * 100 : 0;

      return (
        <div className="pr-2 min-w-[70px]">
          <div className="flex flex-col items-end">
            <div
              className={`flex items-center ${
                isPositive ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3 h-3 mr-0.5" />
              ) : (
                <TrendingDown className="w-3 h-3 mr-0.5" />
              )}
              <span className="text-sm font-medium">
                ${Math.abs(change).toFixed(2)}
              </span>
            </div>
            <span
              className={`text-xs ${
                isPositive ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {isPositive ? '+' : ''}
              {new Intl.NumberFormat('en-US').format(
                Math.round(changePct * 100)
              )}
              %
            </span>
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'market_volume',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            Volume
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row, table }) => {
      const volume = row.original.market_volume;

      // Format volume as millions or thousands
      const formatVolume = (val: number) => {
        if (val >= 1000000) {
          return `$${(val / 1000000).toFixed(1)}M`;
        }
        return `$${(val / 1000).toFixed(0)}K`;
      };

      // Calculate percentage for bar
      const allRows = table.getRowModel().rows;
      const maxVolume = Math.max(
        ...allRows.map((r) => r.original.market_volume)
      );
      const percentage = maxVolume > 0 ? (volume / maxVolume) * 100 : 0;

      return (
        <div className="pr-2 min-w-[100px]">
          <div className="text-right tabular-nums text-gray-700 font-medium mb-0.5">
            {formatVolume(volume)}
          </div>
          <div className="relative w-full h-1.5 bg-gray-200 rounded">
            <div
              className="absolute top-0 left-0 h-full bg-[#191919] rounded"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'event_start_date',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
        >
          Start Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const startDate = row.getValue('event_start_date') as string;
      return (
        <div className="text-xs text-gray-700 min-w-[100px]">
          {startDate
            ? new Date(startDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
              })
            : ''}
        </div>
      );
    }
  },
  {
    accessorKey: 'event_end_date',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
        >
          End Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const endDate = row.getValue('event_end_date') as string;
      return (
        <div className="text-xs text-gray-700 min-w-[100px]">
          {endDate
            ? new Date(endDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
              })
            : ''}
        </div>
      );
    }
  },
  {
    accessorKey: 'event_tags',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto min-w-[150px]"
        >
          Tags
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const price = row.original;
      const [showAllTags, setShowAllTags] = React.useState(false);

      // Handle event_tags as either an array or a comma-separated string
      let tags: string[] = [];
      if (Array.isArray(price.event_tags)) {
        tags = price.event_tags;
      } else if (
        typeof price.event_tags === 'string' &&
        price.event_tags.length > 0
      ) {
        try {
          const parsed = JSON.parse(price.event_tags);
          tags = Array.isArray(parsed) ? parsed : [];
        } catch {
          tags = price.event_tags
            .split(';')
            .map((tag: string) => tag.trim())
            .filter(Boolean);
        }
      }

      if (tags.length === 0)
        return <div className="text-sm text-gray-500"></div>;

      // Sort tags alphabetically
      const sortedTags = [...tags].sort((a, b) => a.localeCompare(b));
      const displayTags = showAllTags ? sortedTags : sortedTags.slice(0, 1);
      const remainingCount = tags.length - 1;

      return (
        <div className="flex flex-wrap gap-1 items-center">
          {displayTags.map((tag, index) => (
            <Link
              key={index}
              href={`/tags/${encodeURIComponent(tag)}`}
              className="px-2 py-0.5 text-xs rounded-full bg-[#191919]/10 text-[#191919] hover:bg-[#191919]/20 transition-colors"
            >
              {tag}
            </Link>
          ))}
          {remainingCount > 0 && (
            <button
              onClick={() => setShowAllTags(!showAllTags)}
              className="px-2 py-0.5 text-xs rounded-full bg-[#191919]/5 text-[#191919]/90 hover:bg-[#191919]/10 transition-colors"
            >
              {showAllTags ? '-' : `+${remainingCount}`}
            </button>
          )}
        </div>
      );
    },
    sortingFn: (rowA, rowB) => {
      const a = Array.isArray(rowA.original.event_tags)
        ? rowA.original.event_tags
        : typeof rowA.original.event_tags === 'string'
          ? [rowA.original.event_tags]
          : [];
      const b = Array.isArray(rowB.original.event_tags)
        ? rowB.original.event_tags
        : typeof rowB.original.event_tags === 'string'
          ? [rowB.original.event_tags]
          : [];
      return a.join(',').localeCompare(b.join(','));
    }
  }
];
