'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { tableStyles } from '@/lib/table-styles';

// Define chain color mapping based on brand colors
const chainColorMap: Record<
  string,
  { bg: string; text: string; border: string; hoverBg?: string }
> = {
  ethereum: {
    bg: 'bg-slate-200',
    text: 'text-slate-800',
    border: 'border border-slate-300',
    hoverBg: 'hover:bg-slate-300'
  },
  base: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border border-blue-300',
    hoverBg: 'hover:bg-blue-200'
  },
  arbitrum: {
    bg: 'bg-indigo-100',
    text: 'text-indigo-800',
    border: 'border border-indigo-300',
    hoverBg: 'hover:bg-indigo-200'
  },
  optimism: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border border-red-200',
    hoverBg: 'hover:bg-red-200'
  },
  bnb: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    border: 'border border-yellow-300',
    hoverBg: 'hover:bg-yellow-200'
  },
  polygon: {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border border-purple-300',
    hoverBg: 'hover:bg-purple-200'
  },
  avalanche: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border border-red-300',
    hoverBg: 'hover:bg-red-200'
  },
  fantom: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border border-blue-300',
    hoverBg: 'hover:bg-blue-200'
  },
  zksync: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border border-blue-300',
    hoverBg: 'hover:bg-blue-200'
  },
  gnosis: {
    bg: 'bg-teal-100',
    text: 'text-teal-800',
    border: 'border border-teal-300',
    hoverBg: 'hover:bg-teal-200'
  },
  linea: {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border border-gray-300',
    hoverBg: 'hover:bg-gray-200'
  },
  solana: {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border border-purple-300',
    hoverBg: 'hover:bg-purple-200'
  },
  manta: {
    bg: 'bg-pink-100',
    text: 'text-pink-800',
    border: 'border border-pink-300',
    hoverBg: 'hover:bg-pink-200'
  },
  unichain: {
    bg: 'bg-pink-100',
    text: 'text-pink-800',
    border: 'border border-pink-300',
    hoverBg: 'hover:bg-pink-200'
  },
  // Default styling for chains without specific colors
  default: {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border border-gray-300',
    hoverBg: 'hover:bg-gray-200'
  }
};

// Define the structure of a single balance item from the Dune API response
export interface DuneBalanceItem {
  chain: string;
  chain_id: number;
  address: string;
  amount: string; // Keep as string for large numbers
  symbol: string;
  name: string;
  decimals: number;
  price_usd: number | null;
  value_usd: number | null;
  pool_size?: number;
  low_liquidity?: boolean;
  token_metadata?: {
    logo?: string;
  };
}

// Helper function to format currency
const formatCurrency = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return 'N/A';
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

// Helper function to format large numbers (token amounts) without viem
const formatTokenAmount = (amountStr: string, decimals: number): string => {
  try {
    if (!amountStr || typeof amountStr !== 'string') {
      return 'Invalid Amount';
    }
    const amountBigInt = BigInt(amountStr);
    const divisor = BigInt(10) ** BigInt(decimals);

    // Calculate integer and fractional parts
    const integerPart = amountBigInt / divisor;
    const fractionalPartBigInt = amountBigInt % divisor;

    // Pad fractional part with leading zeros if necessary
    const fractionalPartStr = fractionalPartBigInt
      .toString()
      .padStart(decimals, '0');

    // Combine parts and format
    const fullNumberStr = `${integerPart}.${fractionalPartStr}`;
    const numberAmount = parseFloat(fullNumberStr);

    // Handle potential NaN after parseFloat
    if (isNaN(numberAmount)) {
      return 'Invalid Amount';
    }

    return numberAmount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  } catch (e) {
    console.error('Error formatting token amount:', amountStr, decimals, e);
    return 'Invalid Amount';
  }
};

export const CryptoBalancesColumns: ColumnDef<DuneBalanceItem>[] = [
  {
    accessorKey: 'symbol',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Token
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const symbol = row.getValue('symbol') as string;
      const name = row.original.name;
      const chain = row.original.chain;
      const address = row.original.address;
      const logoUrl = row.original.token_metadata?.logo;
      const dexScreenerChain = chain === 'bnb' ? 'bsc' : chain;
      const dexScreenerUrl = `https://dexscreener.com/${dexScreenerChain}/${address}`;

      return (
        <div className="flex items-center pl-4">
          {logoUrl && (
            <img
              src={logoUrl}
              alt={`${symbol} logo`}
              className="w-6 h-6 mr-2 rounded-full flex-shrink-0"
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
          )}
          <a
            href={dexScreenerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium hover:underline"
            title={`${name} on ${chain}`}
          >
            {symbol}
          </a>
        </div>
      );
    }
  },
  {
    accessorKey: 'chain',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Chain
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const chain = row.getValue('chain') as string;
      const chainLower = chain.toLowerCase();
      const { bg, text, border, hoverBg } =
        chainColorMap[chainLower] || chainColorMap.default;

      // Map 'bnb' to 'bsc' for the logo URL, use lowercase chain name otherwise
      const logoChainName = chainLower === 'bnb' ? 'bsc' : chainLower;
      const chainLogoUrl = `https://dd.dexscreener.com/ds-data/chains/${logoChainName}.png`;

      // Capitalize the first letter of the chain name
      const capitalizedChain =
        chain.charAt(0).toUpperCase() + chain.slice(1).toLowerCase();

      return (
        <div className="flex items-center justify-start pl-4">
          {/* Chain Name Badge with Logo Inside */}
          <div
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${bg} ${text} ${border} ${hoverBg || ''} transition-colors shadow-sm`} // Adjusted padding
            title={`${capitalizedChain} blockchain`}
          >
            {/* Chain Logo */}
            <img
              src={chainLogoUrl}
              alt={`${capitalizedChain} logo`}
              className="w-3.5 h-3.5 mr-1.5 rounded-full" // Adjusted size and margin
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none'; // Hide if image fails to load
              }}
            />
            {/* Chain Name */}
            {capitalizedChain}
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          className={tableStyles.headerButtonEnd}
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = row.getValue('amount') as string;
      const decimals = row.original.decimals;
      const formattedAmount = formatTokenAmount(amount, decimals);
      return (
        <div className="text-right font-mono pr-4 text-gray-700">
          {formattedAmount}
        </div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      // Custom sort by numeric value of amount (considering decimals) - Manual BigInt version
      try {
        const amountAStr = rowA.getValue(columnId) as string;
        const amountBStr = rowB.getValue(columnId) as string;
        const decimalsA = rowA.original.decimals;
        const decimalsB = rowB.original.decimals;

        // Convert to comparable numbers using BigInt logic
        const valueA = Number(BigInt(amountAStr)) / 10 ** decimalsA;
        const valueB = Number(BigInt(amountBStr)) / 10 ** decimalsB;

        if (isNaN(valueA) || isNaN(valueB)) return 0; // Handle potential NaN

        return valueA - valueB;
      } catch {
        return 0; // Handle potential errors during conversion
      }
    }
  },
  {
    accessorKey: 'price_usd',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          className={tableStyles.headerButtonEnd}
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Price (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const price = row.getValue('price_usd') as number | null;
      return (
        <div className="text-right font-mono pr-4 text-gray-700">
          {formatCurrency(price)}
        </div>
      );
    }
  },
  {
    accessorKey: 'value_usd',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          className={tableStyles.headerButtonEnd}
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Value (USD)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row, table }) => {
      const value = row.getValue('value_usd') as number | null;
      const numericValue = value ?? 0;
      // Format currency rounded to nearest dollar
      const formattedValue = (value ?? 0).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      });

      // Calculate max value for the column
      const allValues = table
        .getRowModel()
        .rows.map((r) => r.getValue('value_usd') as number | null)
        .map((v) => v ?? 0);
      const maxValue = Math.max(...allValues);
      const percentage = maxValue > 0 ? (numericValue / maxValue) * 100 : 0;

      const barColor = 'bg-off-black'; // Changed to off-black from new color palette

      return (
        <div className="flex flex-col gap-1 pr-4">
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
          <div className="text-xs text-right font-medium tabular-nums text-off-black">
            {formattedValue}
          </div>
        </div>
      );
    }
  }
];
