import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { ArrowUpDown } from 'lucide-react';
import React from 'react';
import { tableStyles } from '@/lib/table-styles';
import Link from 'next/link';
import Image from 'next/image';

interface CombinedMarketData {
  event_id: string;
  market_id: string;
  event_title: string;
  market_title: string;
  event_start_date: string;
  event_end_date: string;
  market_status: string;
  outcome_1_title: string;
  outcome_2_title: string;
  outcome_1_price: number;
  outcome_2_price: number;
  event_tags: string[];
  event_icon: string;
  event_slug: string;
  source: string;
  market_volume: number;
  market_open_interest: number;
}

export const DashboardColumns = (): ColumnDef<CombinedMarketData>[] => [
  {
    accessorKey: 'event_title',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Market
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const market = row.original;
      // Determine link based on source
      const href =
        market.source?.toLowerCase() === 'polymarket'
          ? `/markets/${market.event_id}`
          : market.event_slug || '#';

      // Determine if external link
      const isExternal = market.source?.toLowerCase() === 'kalshi';

      return (
        <div className="flex items-center min-w-[300px]">
          {market.event_icon && (
            <img
              src={market.event_icon}
              alt={market.event_title}
              className="w-8 h-8 mr-2 rounded-full flex-shrink-0"
            />
          )}
          <div className="flex-1">
            {isExternal ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={tableStyles.cell.link}
              >
                {market.event_title}
              </a>
            ) : (
              <Link
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={tableStyles.cell.link}
              >
                {market.event_title}
              </Link>
            )}
            <div className="text-xs text-gray-500">{market.market_title}</div>
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'outcome_1_title',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Outcome 1
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const title = row.getValue('outcome_1_title') as string;
      const price = row.original.outcome_1_price;
      const percentage = price * 100;
      const source = row.original.source;
      const barColorClass =
        source?.toLowerCase() === 'polymarket' ? 'bg-blue-500' : 'bg-green-500';

      return (
        <div className="min-w-[120px] py-1">
          <div className="text-xs text-gray-700">{title}</div>
          <div className="flex items-center gap-2">
            <div className="relative w-24 h-4 bg-gray-100 rounded">
              <div
                className={`absolute top-0 left-0 h-4 ${barColorClass} rounded`}
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="text-xs font-medium text-gray-700">
              {percentage.toFixed(0)}%
            </span>
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'outcome_2_title',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Outcome 2
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const title = row.getValue('outcome_2_title') as string;
      const price = row.original.outcome_2_price;
      const percentage = price * 100;
      const source = row.original.source;
      const barColorClass =
        source?.toLowerCase() === 'polymarket' ? 'bg-blue-500' : 'bg-green-500';

      return (
        <div className="min-w-[120px] py-1">
          <div className="text-xs text-gray-700">{title}</div>
          <div className="flex items-center gap-2">
            <div className="relative w-24 h-4 bg-gray-100 rounded">
              <div
                className={`absolute top-0 left-0 h-4 ${barColorClass} rounded`}
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="text-xs font-medium text-gray-700">
              {percentage.toFixed(0)}%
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
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Volume
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const volume = row.getValue('market_volume') as number;
      return (
        <div className="text-xs text-gray-700 min-w-[100px] text-right font-medium pr-4 tabular-nums">
          {volume ? `$${Math.round(volume).toLocaleString()}` : 'N/A'}
        </div>
      );
    }
  },
  {
    accessorKey: 'market_open_interest',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Open Interest
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const openInterest = row.getValue('market_open_interest') as number;
      return (
        <div className="text-xs text-gray-700 min-w-[120px] text-right font-medium pr-4 tabular-nums">
          {openInterest
            ? `$${Math.round(openInterest).toLocaleString()}`
            : 'N/A'}
        </div>
      );
    }
  },
  {
    accessorKey: 'source',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Source
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const source = row.getValue('source') as string;

      if (source?.toLowerCase() === 'polymarket') {
        return (
          <div className="flex items-center justify-start w-[100px]">
            <Image
              src="/polymarket-logo.png"
              alt="Polymarket Logo"
              width={80} // Adjust width as needed
              height={16} // Adjust height as needed
            />
          </div>
        );
      } else if (source?.toLowerCase() === 'kalshi') {
        return (
          <div className="flex items-center justify-start w-[100px]">
            <Image
              src="/kalshi.svg"
              alt="Kalshi Logo"
              width={40} // Adjust width as needed
              height={8} // Adjust height as needed
            />
          </div>
        );
      } else {
        // Fallback for other sources or if source is undefined
        const sourceFormatted = source
          ? source.charAt(0).toUpperCase() + source.slice(1).toLowerCase()
          : '';
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs bg-gray-50 text-gray-700 w-[100px] text-center`}
          >
            {sourceFormatted || 'N/A'}
          </span>
        );
      }
    }
  },
  {
    accessorKey: 'market_status',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const status = row.original.market_status;
      return (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            status === 'open' || status === 'Active'
              ? 'bg-green-50 text-green-700'
              : status === 'Upcoming'
                ? 'bg-blue-50 text-blue-700'
                : 'bg-red-50 text-red-700'
          }`}
        >
          {status}
        </span>
      );
    }
  }
];
