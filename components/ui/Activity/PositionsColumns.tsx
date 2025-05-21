import { ColumnDef, Row, Table } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { ArrowUpDown } from 'lucide-react';
import Link from 'next/link';
import { tableStyles } from '@/lib/table-styles';

export interface Position {
  trader_id: string;
  trader_name: string;
  event_id: string;
  event_title: string;
  question: string;
  current_shares: number;
  current_value: number;
  invested_usd: number;
  unrealized_gain_usd: number;
  realized_gain_usd: number;
  overall_gain_usd: number;
  tags?: string;
  creator_name?: string;
  market_icon?: string;
  trader_tags?: string;
  start_date?: string;
  close_date?: string;
  closed?: boolean;
}

export interface PositionsColumnsProps {
  showTraderTags?: boolean;
}

export const PositionsColumns = ({
  showTraderTags = false
}: PositionsColumnsProps = {}): ColumnDef<Position>[] => [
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
    accessorKey: 'event_title',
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
      const position = row.original;
      return (
        <div className="flex items-center min-w-[240px]">
          {position.market_icon && (
            <img
              src={position.market_icon}
              alt={position.event_title}
              className="w-8 h-8 mr-2 rounded-full flex-shrink-0"
            />
          )}
          <div className="flex flex-col">
            <Link
              href={`/markets/${position.event_id}`}
              className={tableStyles.cell.link}
            >
              {position.event_title}
            </Link>
            {position.closed !== undefined && (
              <span
                className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block w-fit ${
                  position.closed
                    ? 'bg-red-100 text-red-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {position.closed ? 'Closed' : 'Active'}
              </span>
            )}
          </div>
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
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
        >
          Position
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="min-w-[160px] truncate font-medium text-gray-700">
          {row.original.question}
        </div>
      );
    }
  },
  // {
  //   accessorKey: 'current_shares',
  //   header: ({ column }) => {
  //     return (
  //       <div className="text-right">
  //         <Button
  //           onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
  //           className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
  //         >
  //           Shares
  //           <ArrowUpDown className="ml-2 h-4 w-4" />
  //         </Button>
  //       </div>
  //     );
  //   },
  //   cell: ({ row, table }) => {
  //     const shares = parseFloat(row.original.current_shares.toString());
  //     const allRows = table.getRowModel().rows;
  //     let maxShares = Math.max(
  //       ...allRows.map((r) =>
  //         Math.abs(parseFloat(r.original.current_shares.toString()))
  //       )
  //     );
  //     const percentage =
  //       maxShares > 0 ? (Math.abs(shares) / maxShares) * 100 : 0;

  //     return (
  //       <div className="pr-2 min-w-[100px]">
  //         <div className="text-right tabular-nums text-gray-700 font-medium mb-0.5">
  //           {shares.toLocaleString(undefined, {
  //             minimumFractionDigits: 0,
  //             maximumFractionDigits: 0
  //           })}
  //         </div>
  //         <div className="relative w-full h-2 bg-gray-200 rounded">
  //           <div
  //             className={`absolute top-0 left-0 h-full bg-[#1652f0] rounded`}
  //             style={{ width: `${percentage}%` }}
  //           />
  //         </div>
  //       </div>
  //     );
  //   }
  // },
  {
    accessorKey: 'current_value',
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
      const value = parseFloat(row.original.current_value.toString());
      const allRows = table.getRowModel().rows;
      let maxValue = Math.max(
        ...allRows.map((r) =>
          Math.abs(parseFloat(r.original.current_value.toString()))
        )
      );
      const percentage = maxValue > 0 ? (Math.abs(value) / maxValue) * 100 : 0;

      return (
        <div className="pr-2 min-w-[100px]">
          <div className="text-right tabular-nums text-gray-700 font-medium mb-0.5">
            $
            {value.toLocaleString(undefined, {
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
  },
  {
    accessorKey: 'invested_usd',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            Invested
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row, table }) => {
      const invested = Math.round(
        parseFloat(row.original.invested_usd.toString())
      );
      const allRows = table.getRowModel().rows;
      let maxInvested = Math.max(
        ...allRows.map((r) =>
          Math.abs(Math.round(parseFloat(r.original.invested_usd.toString())))
        )
      );
      const percentage =
        maxInvested > 0 ? (Math.abs(invested) / maxInvested) * 100 : 0;

      return (
        <div className="pr-2 min-w-[100px]">
          <div className="text-right tabular-nums text-gray-700 font-medium mb-0.5">
            ${invested.toLocaleString()}
          </div>
          <div className="relative w-full h-2 bg-gray-200 rounded">
            <div
              className={`absolute top-0 left-0 h-full bg-gray-500 rounded`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'realized_gain_usd',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            Realized PnL
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row, table }) => {
      const realizedPnl = Math.round(
        parseFloat(row.original.realized_gain_usd.toString())
      );
      const isPositive = realizedPnl > 0;
      const isNegative = realizedPnl < 0;

      const allRows = table.getRowModel().rows;
      let maxRealizedPnl = Math.max(
        ...allRows.map((r) =>
          Math.abs(
            Math.round(parseFloat(r.original.realized_gain_usd.toString()))
          )
        )
      );
      const percentage =
        maxRealizedPnl > 0 ? (Math.abs(realizedPnl) / maxRealizedPnl) * 100 : 0;

      return (
        <div className="pr-2 min-w-[100px]">
          <div
            className={`text-right tabular-nums font-medium mb-0.5 ${
              isPositive
                ? 'text-green-600'
                : isNegative
                  ? 'text-red-600'
                  : 'text-gray-600'
            }`}
          >
            {isPositive ? '+' : ''}${realizedPnl.toLocaleString()}
          </div>
          <div className="relative w-full h-2 bg-gray-200 rounded">
            <div
              className={`absolute top-0 left-0 h-full rounded ${
                isPositive
                  ? 'bg-green-500'
                  : isNegative
                    ? 'bg-red-500'
                    : 'bg-gray-400'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'unrealized_gain_usd',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            Unrealized PnL
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row, table }) => {
      const unrealizedPnl = Math.round(
        parseFloat(row.original.unrealized_gain_usd.toString())
      );
      const isPositive = unrealizedPnl > 0;
      const isNegative = unrealizedPnl < 0;

      const allRows = table.getRowModel().rows;
      let maxUnrealizedPnl = Math.max(
        ...allRows.map((r) =>
          Math.abs(
            Math.round(parseFloat(r.original.unrealized_gain_usd.toString()))
          )
        )
      );
      const percentage =
        maxUnrealizedPnl > 0
          ? (Math.abs(unrealizedPnl) / maxUnrealizedPnl) * 100
          : 0;

      return (
        <div className="pr-2 min-w-[100px]">
          <div
            className={`text-right tabular-nums font-medium mb-0.5 ${
              isPositive
                ? 'text-green-600'
                : isNegative
                  ? 'text-red-600'
                  : 'text-gray-600'
            }`}
          >
            {isPositive ? '+' : ''}${unrealizedPnl.toLocaleString()}
          </div>
          <div className="relative w-full h-2 bg-gray-200 rounded">
            <div
              className={`absolute top-0 left-0 h-full rounded ${
                isPositive
                  ? 'bg-green-500'
                  : isNegative
                    ? 'bg-red-500'
                    : 'bg-gray-400'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'overall_gain_usd',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            Overall PnL
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row, table }) => {
      const pnl = Math.round(
        parseFloat(row.original.overall_gain_usd.toString())
      );
      const isPositive = pnl > 0;
      const isNegative = pnl < 0;

      const allRows = table.getRowModel().rows;
      let maxPnl = Math.max(
        ...allRows.map((r) =>
          Math.abs(
            Math.round(parseFloat(r.original.overall_gain_usd.toString()))
          )
        )
      );
      const percentage = maxPnl > 0 ? (Math.abs(pnl) / maxPnl) * 100 : 0;

      return (
        <div className="pr-2 min-w-[100px]">
          <div
            className={`text-right tabular-nums font-medium mb-0.5 ${
              isPositive
                ? 'text-green-600'
                : isNegative
                  ? 'text-red-600'
                  : 'text-gray-600'
            }`}
          >
            {isPositive ? '+' : ''}${pnl.toLocaleString()}
          </div>
          <div className="relative w-full h-2 bg-gray-200 rounded">
            <div
              className={`absolute top-0 left-0 h-full rounded ${
                isPositive
                  ? 'bg-green-500'
                  : isNegative
                    ? 'bg-red-500'
                    : 'bg-gray-400'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  }
];
