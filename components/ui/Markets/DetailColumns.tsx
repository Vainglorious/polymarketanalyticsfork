'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Item } from '@/utils/types';
import { tableStyles } from '@/lib/table-styles';

interface DetailColumnsProps {
  showTraderTags: boolean;
}

export const DetailColumns = ({
  showTraderTags
}: DetailColumnsProps): ColumnDef<Item>[] => [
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
      const tags = row.original.trader_tags;

      return (
        <div className="flex flex-col">
          <a
            href={`/traders/${traderId}`}
            className={`${tableStyles.cell.link} text-[13px] font-medium`}
          >
            {displayName}
          </a>
          {showTraderTags && tags && (
            <div className="flex flex-wrap gap-1 mt-2">
              {tags.split(';').map((tag, index) => (
                <span
                  key={index}
                  className="bg-gray-100 text-gray-600 text-[9px] font-normal px-1 py-0.5 rounded-full border border-gray-300"
                >
                  {tag.trim()}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }
  },
  // {
  //   accessorKey: 'event_title',
  //   header: ({ column }) => {
  //     return (
  //       <Button
  //         onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
  //         className={tableStyles.headerButton}
  //       >
  //         Event
  //         <ArrowUpDown className="ml-2 h-4 w-4" />
  //       </Button>
  //     );
  //   },
  //   cell: ({ row }) => {
  //     const eventTitle = row.getValue('event_title') as string;
  //     const eventId = row.original.event_id;
  //     const marketIcon = row.original.market_icon;

  //     return (
  //       <a href={`/markets/${eventId}`} className={tableStyles.cell.link}>
  //         <div className="flex items-center">
  //           {marketIcon && (
  //             <img
  //               src={marketIcon}
  //               alt={eventTitle}
  //               className="w-5 h-5 mr-2 rounded-full flex-shrink-0"
  //             />
  //           )}
  //           <span>{eventTitle}</span>
  //         </div>
  //       </a>
  //     );
  //   }
  // },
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
    size: 150,
    cell: ({ row, table }) => {
      const amount = parseFloat(row.getValue('realized_gain_usd'));
      const roundedAmount = Math.round(amount);
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(Math.abs(roundedAmount));

      // Calculate max absolute value for the column
      const allValues = table
        .getRowModel()
        .rows.map((r) => parseFloat(r.getValue('realized_gain_usd')));
      const maxAbsValue = Math.max(...allValues.map(Math.abs));
      const percentage =
        maxAbsValue > 0 ? (Math.abs(roundedAmount) / maxAbsValue) * 100 : 0;

      const barColor =
        roundedAmount > 0
          ? 'bg-emerald-500'
          : roundedAmount < 0
            ? 'bg-red-500'
            : 'bg-gray-200';
      const textColor =
        roundedAmount > 0
          ? 'text-emerald-600'
          : roundedAmount < 0
            ? 'text-red-600'
            : 'text-gray-600';

      return (
        <div className="flex flex-col gap-1">
          <div className="relative w-full h-1.5">
            <div className="absolute inset-0 rounded-full bg-gray-100">
              {percentage > 0 && (
                <div
                  className={`absolute inset-y-0 left-0 rounded-full ${barColor}`}
                  style={{ width: `${percentage}%` }}
                />
              )}
            </div>
          </div>
          <div
            className={`text-xs text-right font-medium tabular-nums pr-2 ${textColor}`}
          >
            {roundedAmount < 0 ? '-' : ''}${formatted.replace('$', '')}
          </div>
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
    size: 150,
    cell: ({ row, table }) => {
      const amount = parseFloat(row.getValue('unrealized_gain_usd'));
      const roundedAmount = Math.round(amount);
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(Math.abs(roundedAmount));

      // Calculate max absolute value for the column
      const allValues = table
        .getRowModel()
        .rows.map((r) => parseFloat(r.getValue('unrealized_gain_usd')));
      const maxAbsValue = Math.max(...allValues.map(Math.abs));
      const percentage =
        maxAbsValue > 0 ? (Math.abs(roundedAmount) / maxAbsValue) * 100 : 0;

      const barColor =
        roundedAmount > 0
          ? 'bg-emerald-500'
          : roundedAmount < 0
            ? 'bg-red-500'
            : 'bg-gray-200';
      const textColor =
        roundedAmount > 0
          ? 'text-emerald-600'
          : roundedAmount < 0
            ? 'text-red-600'
            : 'text-gray-600';

      return (
        <div className="flex flex-col gap-1">
          <div className="relative w-full h-1.5">
            <div className="absolute inset-0 rounded-full bg-gray-100">
              {percentage > 0 && (
                <div
                  className={`absolute inset-y-0 left-0 rounded-full ${barColor}`}
                  style={{ width: `${percentage}%` }}
                />
              )}
            </div>
          </div>
          <div
            className={`text-xs text-right font-medium tabular-nums pr-2 ${textColor}`}
          >
            {roundedAmount < 0 ? '-' : ''}${formatted.replace('$', '')}
          </div>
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
    size: 150,
    cell: ({ row, table }) => {
      const amount = parseFloat(row.getValue('overall_gain_usd'));
      const roundedAmount = Math.round(amount);
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(Math.abs(roundedAmount));

      // Calculate max absolute value for the column
      const allValues = table
        .getRowModel()
        .rows.map((r) => parseFloat(r.getValue('overall_gain_usd')));
      const maxAbsValue = Math.max(...allValues.map(Math.abs));
      const percentage =
        maxAbsValue > 0 ? (Math.abs(roundedAmount) / maxAbsValue) * 100 : 0;

      const barColor =
        roundedAmount > 0
          ? 'bg-emerald-500'
          : roundedAmount < 0
            ? 'bg-red-500'
            : 'bg-gray-200';
      const textColor =
        roundedAmount > 0
          ? 'text-emerald-600'
          : roundedAmount < 0
            ? 'text-red-600'
            : 'text-gray-600';

      return (
        <div className="flex flex-col gap-1">
          <div className="relative w-full h-1.5">
            <div className="absolute inset-0 rounded-full bg-gray-100">
              {percentage > 0 && (
                <div
                  className={`absolute inset-y-0 left-0 rounded-full ${barColor}`}
                  style={{ width: `${percentage}%` }}
                />
              )}
            </div>
          </div>
          <div
            className={`text-xs text-right font-medium tabular-nums pr-2 ${textColor}`}
          >
            {roundedAmount < 0 ? '-' : ''}${formatted.replace('$', '')}
          </div>
        </div>
      );
    }
  }
];
