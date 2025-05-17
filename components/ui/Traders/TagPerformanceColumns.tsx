'use client';

import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { tableStyles } from '@/lib/table-styles';

// Fix the formatCurrency function to handle undefined/null values
const formatCurrency = (value: number | null | undefined): string => {
  if (value === null || value === undefined) {
    return '0.00';
  }
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
};

export interface CategoryPerformanceItem {
  tag: string;
  rank?: number;
  total_positions: number;
  active_positions: number;
  event_ct: number;
  win_count: number;
  win_rate: number;
  win_amount: number;
  loss_amount: number;
  total_current_value: number;
  overall_gain: number;
}

export const CategoryPerformanceColumns: ColumnDef<CategoryPerformanceItem>[] =
  [
    {
      accessorKey: 'tag',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButton}
          >
            Category
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const tag = row.getValue('tag') as string;
        return (
          <Link
            href={`/tags/${encodeURIComponent(tag)}`}
            className={tableStyles.cell.link}
          >
            {tag}
          </Link>
        );
      }
    },
    {
      accessorKey: 'rank',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Rank
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const value = row.getValue('rank') as number | undefined;
        return (
          <div className="text-right text-gray-700 pr-2">
            {value !== undefined ? `#${value.toLocaleString()}` : 'N/A'}
          </div>
        );
      },
      size: 80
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
        return <div className="text-right text-gray-700">{value}</div>;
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
            Active
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const value = row.getValue('active_positions') as number;
        return <div className="text-right text-gray-700">{value}</div>;
      }
    },
    {
      accessorKey: 'event_ct',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Markets
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const value = row.getValue('event_ct') as number;
        return <div className="text-right text-gray-700">{value}</div>;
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
        const value = row.getValue('total_current_value') as number;
        const formatted = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(Math.round(value));
        return <div className="text-right text-gray-700">{formatted}</div>;
      }
    },
    {
      accessorKey: 'win_rate',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Win Rate
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      size: 90,
      cell: ({ row, table }) => {
        const value = (row.getValue('win_rate') as number) * 100;

        // Get max and min values for the column
        const values = table
          .getRowModel()
          .rows.map((r) => (r.getValue('win_rate') as number) * 100);
        const maxValue = Math.max(...values);
        const minValue = Math.min(...values);

        // Calculate color intensity (0 to 1)
        const percentage = (value - minValue) / (maxValue - minValue || 1); // Avoid division by zero

        // Create a lighter green background for better text contrast
        const backgroundColor = `rgba(34, 197, 94, ${0.3 + percentage * 0.7})`; // green-500 with variable opacity

        return (
          <div className="flex justify-end pr-2">
            <span
              className="px-2 py-0.5 rounded text-xs font-semibold text-green-900 bg-opacity-80"
              style={{ backgroundColor }}
            >
              {value.toFixed(1)}%
            </span>
          </div>
        );
      }
    },
    // {
    //   accessorKey: 'win_count',
    //   header: ({ column }) => {
    //     return (
    //       <Button
    //         onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
    //         className={tableStyles.headerButtonEnd}
    //       >
    //         Wins
    //         <ArrowUpDown className="ml-2 h-4 w-4" />
    //       </Button>
    //     );
    //   },
    //   cell: ({ row }) => {
    //     const value = row.getValue('win_count') as number;
    //     return <div className="text-right text-gray-700">{value}</div>;
    //   }
    // },
    {
      accessorKey: 'win_amount',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Gains
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      size: 150,
      cell: ({ row, table }) => {
        const amount = row.getValue('win_amount') as number;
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
          .rows.map((r) => r.getValue('win_amount') as number);
        const maxAbsValue = Math.max(...allValues.map(Math.abs));
        const percentage =
          maxAbsValue > 0 ? (Math.abs(roundedAmount) / maxAbsValue) * 100 : 0;

        const barColor = 'bg-emerald-500';
        const textColor = 'text-emerald-600';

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
              ${formatted.replace('$', '')}
            </div>
          </div>
        );
      }
    },
    {
      accessorKey: 'loss_amount',
      header: ({ column }) => {
        return (
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className={tableStyles.headerButtonEnd}
          >
            Losses
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      size: 150,
      cell: ({ row, table }) => {
        const amount = row.getValue('loss_amount') as number;
        const roundedAmount = Math.round(Math.abs(amount)); // Take absolute value for display
        const formatted = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(roundedAmount);

        // Calculate max absolute value for the column
        const allValues = table
          .getRowModel()
          .rows.map((r) => Math.abs(r.getValue('loss_amount') as number));
        const maxAbsValue = Math.max(...allValues);
        const percentage =
          maxAbsValue > 0 ? (roundedAmount / maxAbsValue) * 100 : 0;

        const barColor = 'bg-red-500';
        const textColor = 'text-red-600';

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
              ${formatted.replace('$', '')}
            </div>
          </div>
        );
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
            Overall PnL
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      size: 150,
      cell: ({ row, table }) => {
        const amount = row.getValue('overall_gain') as number;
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
          .rows.map((r) => r.getValue('overall_gain') as number);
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
