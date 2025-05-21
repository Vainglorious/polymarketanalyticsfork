import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { ArrowUpDown } from 'lucide-react';
import Link from 'next/link';
import { tableStyles } from '@/lib/table-styles';
import { formatDistanceToNow } from 'date-fns';

export interface Trade {
  trade_dttm: string;
  trader_id: string;
  trader_name: string;
  side: string;
  amount: number;
  price: number;
  value: number;
  event_id: string;
  market_title: string;
  market_subtitle: string;
  outcome: string;
  market_icon: string;
  trader_tags?: string;
}

export interface TradesColumnsProps {
  showTraderTags?: boolean;
}

export const TradesColumns = ({
  showTraderTags = false
}: TradesColumnsProps = {}): ColumnDef<Trade>[] => [
  {
    accessorKey: 'trade_dttm',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto min-w-[180px]"
        >
          Trade Time
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const tradeTimeUTC = row.original.trade_dttm;
      const dateObject = new Date(tradeTimeUTC + 'Z'); // Add Z to ensure UTC parsing
      const formattedTime = dateObject.toLocaleString(undefined, {
        timeZoneName: 'short'
      });

      return (
        <div className="min-w-[170px]">
          <div className="text-gray-700 font-medium">{formattedTime}</div>
        </div>
      );
    }
  },
  {
    accessorKey: 'trader_name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
        >
          Trader
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const trader = row.original;
      const traderName = trader.trader_name || 'Anonymous';
      const displayName =
        traderName.length > 18
          ? `${traderName.slice(0, 4)}...${traderName.slice(-4)}`
          : traderName;
      return (
        <div className="min-w-[150px]">
          <Link
            href={`/traders/${trader.trader_id}`}
            className={tableStyles.cell.link}
          >
            {displayName}
          </Link>
          {showTraderTags && trader.trader_tags && (
            <div className="flex flex-wrap gap-1 mt-1">
              {trader.trader_tags.split(';').map((tag, index) => (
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
  {
    accessorKey: 'side',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
        >
          Side
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const side = row.original.side;
      return (
        <div className="min-w-[80px]">
          <span
            className={`text-xs px-2 py-1 rounded-full font-medium ${
              side === 'buy'
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {side === 'buy' ? 'Buy' : 'Sell'}
          </span>
        </div>
      );
    }
  },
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
      const trade = row.original;
      return (
        <div className="flex items-center min-w-[220px]">
          {trade.market_icon && (
            <img
              src={trade.market_icon}
              alt={trade.market_title}
              className="w-8 h-8 mr-2 rounded-full flex-shrink-0"
            />
          )}
          <div className="flex flex-col">
            <Link
              href={`/markets/${trade.event_id}`}
              className={tableStyles.cell.link}
            >
              {trade.market_title}
            </Link>
            {trade.market_subtitle && (
              <span className="text-xs text-gray-500">
                {trade.market_subtitle}
              </span>
            )}
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'outcome',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
        >
          Outcome
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="min-w-[120px] truncate font-medium text-gray-700">
          {row.original.outcome}
        </div>
      );
    }
  },
  {
    accessorKey: 'value',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            Value
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row, table }) => {
      const value = parseFloat(row.original.value.toString());
      const allRows = table.getRowModel().rows;
      let maxValue = Math.max(
        ...allRows.map((r) => Math.abs(parseFloat(r.original.value.toString())))
      );
      const percentage = maxValue > 0 ? (Math.abs(value) / maxValue) * 100 : 0;

      return (
        <div className="pr-2 min-w-[80px]">
          <div className="text-right tabular-nums text-gray-700 font-medium mb-0.5">
            $
            {value.toLocaleString(undefined, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            })}
          </div>
          <div className="relative w-full h-2 bg-gray-200 rounded">
            <div
              className={`absolute top-0 left-0 h-full bg-green-500 rounded`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'price',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            Price
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row, table }) => {
      const price = row.original.price;
      const allRows = table.getRowModel().rows;
      let maxPrice = Math.max(...allRows.map((r) => r.original.price));
      const percentage = maxPrice > 0 ? (price / maxPrice) * 100 : 0;

      // Display price as currency (e.g., $0.75)
      const priceCurrency = price.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

      return (
        <div className="pr-2 min-w-[80px]">
          <div className="text-right tabular-nums text-gray-700 font-medium mb-0.5">
            {priceCurrency}
          </div>
          <div className="relative w-full h-2 bg-gray-200 rounded">
            <div
              className={`absolute top-0 left-0 h-full bg-green-500 rounded`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            Shares
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row, table }) => {
      const amount = parseFloat(row.original.amount.toString());
      const allRows = table.getRowModel().rows;
      let maxAmount = Math.max(
        ...allRows.map((r) =>
          Math.abs(parseFloat(r.original.amount.toString()))
        )
      );
      const percentage =
        maxAmount > 0 ? (Math.abs(amount) / maxAmount) * 100 : 0;

      return (
        <div className="pr-2 min-w-[80px]">
          <div className="text-right tabular-nums text-gray-700 font-medium mb-0.5">
            {amount.toLocaleString(undefined, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            })}
          </div>
          <div className="relative w-full h-2 bg-gray-200 rounded">
            <div
              className={`absolute top-0 left-0 h-full bg-[#1652f0] rounded`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  }
];
