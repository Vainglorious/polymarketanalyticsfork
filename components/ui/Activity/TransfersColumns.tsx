import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { tableStyles } from '@/lib/table-styles';

export interface Transfer {
  transaction_hash: string;
  tx_type: string;
  block_timestamp: string;
  trader_id: string;
  trader_name: string | null;
  amount_usd: number;
  trader_tags: string | null;
}

export const TransfersColumns = (): ColumnDef<Transfer>[] => [
  {
    accessorKey: 'block_timestamp',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto min-w-[180px]"
        >
          Timestamp
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const timestampUTC = row.original.block_timestamp;
      const dateObject = new Date(timestampUTC + 'Z'); // Add Z to ensure UTC parsing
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
      const traderId = trader.trader_id || '';
      const displayName =
        traderName.length > 18
          ? `${traderName.slice(0, 4)}...${traderName.slice(-4)}`
          : traderName;

      return (
        <div className="min-w-[150px]">
          {traderId ? (
            <Link
              href={`/traders/${traderId}`}
              className={tableStyles.cell.link}
            >
              {displayName}
            </Link>
          ) : (
            <span className="text-gray-700">{displayName}</span>
          )}
        </div>
      );
    }
  },
  {
    accessorKey: 'tx_type',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
        >
          Type
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const txType = row.original.tx_type;
      const isDeposit = txType === 'deposit';

      return (
        <span
          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
            isDeposit
              ? 'bg-green-100 text-green-800 border border-green-300'
              : 'bg-red-100 text-red-800 border border-red-300'
          }`}
        >
          {txType.charAt(0).toUpperCase() + txType.slice(1)}
        </span>
      );
    }
  },
  {
    accessorKey: 'amount_usd',
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            Amount (USD)
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row, table }) => {
      const amount = parseFloat(row.original.amount_usd.toString());
      const isDeposit = row.original.tx_type === 'deposit';

      const allRows = table.getRowModel().rows;
      let maxAmount = Math.max(
        ...allRows.map((r) =>
          Math.abs(parseFloat(r.original.amount_usd.toString()))
        )
      );
      const percentage =
        maxAmount > 0 ? (Math.abs(amount) / maxAmount) * 100 : 0;

      return (
        <div className="pr-2 min-w-[120px]">
          <div
            className={`text-right tabular-nums font-medium mb-0.5 ${
              isDeposit ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {isDeposit ? '+' : '-'}$
            {Math.abs(amount).toLocaleString(undefined, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            })}
          </div>
          <div className="relative w-full h-2 bg-gray-200 rounded">
            <div
              className={`absolute top-0 left-0 h-full rounded ${
                isDeposit ? 'bg-green-500' : 'bg-red-500'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'transaction_hash',
    header: 'Transaction',
    cell: ({ row }) => {
      const hash = row.original.transaction_hash;
      return (
        <div className="flex items-center gap-2">
          <img
            src="https://dd.dexscreener.com/ds-data/chains/polygon.png"
            alt="Polygon"
            className="w-4 h-4"
          />
          <a
            href={`https://polygonscan.com/tx/${hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline flex items-center gap-1 text-xs"
          >
            {hash.slice(0, 8)}...{hash.slice(-6)}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      );
    }
  }
];
