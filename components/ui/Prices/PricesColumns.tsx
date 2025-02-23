import { ColumnDef } from '@tanstack/react-table';
import { formatNumber } from '@/lib/utils';
import { Button } from '@/components/ui/Button/Button';
import { ArrowUpDown, StarIcon } from 'lucide-react';
import { tableStyles } from '@/lib/table-styles';
import React from 'react';

interface PriceData {
  event_id: string;
  slug: string;
  market: string;
  sub_market: string;
  outcome: string;
  latest_price: number;
  pct_change_1h: number;
  pct_change_24h: number;
  tags: string[];
  icon: string;
  isFavorite: boolean;
}

const formatPrice = (value: number): string => {
  return value.toFixed(3);
};

const formatPercentage = (value: number): string => {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
};

export const PricesColumns: ColumnDef<PriceData>[] = [
  {
    id: 'favorite',
    header: '',
    cell: ({ row }) => {
      const [isFavorite, setIsFavorite] = React.useState(row.original.isFavorite || false);
      
      const handleFavoriteClick = () => {
        setIsFavorite(!isFavorite);
        // TODO: Add API Call here
      };

      return (
        <button 
          onClick={handleFavoriteClick}
          className="p-1 hover:bg-gray-100 rounded-full"
        >
          {isFavorite ? (
            <StarIcon className="h-5 w-5 text-yellow-400" />
          ) : (
            <StarIcon className="h-5 w-5 text-gray-300" />
          )}
        </button>
      );
    }
  },
  {
    accessorKey: 'market',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Market
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex items-center">
          {row.original.icon && (
            <img
              src={row.original.icon}
              alt={row.original.market}
              className="w-6 h-6 mr-2 rounded-full flex-shrink-0"
            />
          )}
          <a
            href={`/markets/${row.original.event_id}`}
            className={`${tableStyles.cell.link} break-words whitespace-normal max-w-xl text-sm`}
          >
            {row.original.market}
          </a>
        </div>
      );
    }
  },
  {
    accessorKey: 'sub_market',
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
    cell: ({ row }) => (
      <div className={tableStyles.cell.base}>{row.original.sub_market}</div>
    )
  },
  {
    accessorKey: 'outcome',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Outcome
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className={tableStyles.cell.base}>{row.original.outcome}</div>
    )
  },
  {
    accessorKey: 'latest_price',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Price
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const price = row.original.latest_price;
      return (
        <div className={`${tableStyles.cell.base}`}>
          {price < 1
            ? (price * 100).toFixed(1) + '¢'
            : '$' + formatPrice(price)}
        </div>
      );
    }
  },
  {
    accessorKey: 'pct_change_1h',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          1h Change
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const change = row.original.pct_change_1h;
      const color =
        change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : '';
      return (
        <div className={`${tableStyles.cell.base} ${color} tabular-nums`}>
          {change > 0 ? '+' : ''}
          {formatPercentage(change)}%
        </div>
      );
    }
  },
  {
    accessorKey: 'pct_change_24h',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          24h Change
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const change = row.original.pct_change_24h;
      const color =
        change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : '';
      return (
        <div className={`${tableStyles.cell.base} ${color} tabular-nums`}>
          {change > 0 ? '+' : ''}
          {formatPercentage(change)}%
        </div>
      );
    }
  }
];