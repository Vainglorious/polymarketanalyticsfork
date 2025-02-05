'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { Item } from '@/lib/utils';
import { tableStyles } from '@/lib/table-styles';
import React from 'react';

export const DetailColumns: ColumnDef<Item>[] = [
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
      const eventTitle = row.getValue('event_title') as string;
      const eventId = row.original.event_id;
      return (
        <a href={`/markets/${eventId}`} className={tableStyles.cell.link}>
          {eventTitle}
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
    accessorKey: 'tags',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Tags
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const [showAllTags, setShowAllTags] = React.useState(false);
      const tags =
        (row.getValue('tags') as string)?.split(';').map((tag) => tag.trim()) ||
        [];

      if (!tags || tags.length === 0) return null;

      const displayTags = showAllTags ? tags : tags.slice(0, 5);
      const remainingCount = tags.length - 5;

      return (
        <div className="flex flex-wrap gap-1 items-center">
          {displayTags.map(
            (tag, index) =>
              tag !== 'All' && (
                <a
                  key={index}
                  href={`/tags/${encodeURIComponent(tag)}`}
                  className="inline-flex items-center rounded-full bg-[#1652f0]/5 px-2 py-1 text-xs font-medium text-[#1652f0] hover:bg-[#1652f0]/10 transition-colors"
                >
                  {tag}
                </a>
              )
          )}
          {remainingCount > 0 && (
            <button
              onClick={() => setShowAllTags(!showAllTags)}
              className="px-2 py-1 text-xs rounded-full bg-[#1652f0]/5 text-[#1652f0]/90 hover:bg-[#1652f0]/10 transition-colors"
            >
              {showAllTags ? '- Show Less' : `+${remainingCount}`}
            </button>
          )}
        </div>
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
      return <div className={tableStyles.cell.right}>{formatted}</div>;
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
      return <div className={tableStyles.cell.right}>{formatted}</div>;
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
        <div className="text-right">
          <span className={tableStyles.pnlBadge(amount)}>{formatted}</span>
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
        <div className="text-right">
          <span className={tableStyles.pnlBadge(amount)}>{formatted}</span>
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
          Overall PnL (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = Math.round(parseFloat(row.getValue('overall_gain_usd')));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(amount);
      return (
        <div className="text-right">
          <span className={tableStyles.pnlBadge(amount)}>{formatted}</span>
        </div>
      );
    }
  }
];
