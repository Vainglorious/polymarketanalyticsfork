import { ColumnDef } from '@tanstack/react-table';
import { MarketStats } from '@/lib/utils';
import { formatNumber } from '@/lib/utils';
import { Button } from '@/components/ui/Button/Button';
import { ArrowUpDown } from 'lucide-react';
import { tableStyles } from '@/lib/table-styles';
import React from 'react';

export const DashboardColumns: ColumnDef<MarketStats>[] = [
  {
    accessorKey: 'title',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Title
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const market = row.original;
      return (
        <div className="flex items-center">
          {market.icon && (
            <img
              src={market.icon}
              alt={market.title}
              className="w-6 h-6 mr-2 rounded-full flex-shrink-0"
            />
          )}
          <a
            href={`/markets/${market.event_id}`}
            className={`${tableStyles.cell.link} break-words whitespace-normal max-w-xl text-sm`}
          >
            {market.title}
          </a>
        </div>
      );
    }
  },
  {
    accessorKey: 'enddate',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          End Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const enddate = row.getValue('enddate') as string | null;
      return (
        <div className={tableStyles.cell.base}>
          {enddate ? new Date(enddate).toLocaleDateString() : ''}
        </div>
      );
    }
  },
  {
    accessorKey: 'closed',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <span className={tableStyles.statusBadge(!row.original.closed)}>
        {row.original.closed ? 'Closed' : 'Active'}
      </span>
    )
  },
  {
    accessorKey: 'volume',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Volume
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className={tableStyles.cell.right}>
        ${formatNumber(Math.round(row.original.volume))}
      </div>
    ),
    sortingFn: (rowA, rowB, columnId) => {
      const a = rowA.getValue(columnId) as number;
      const b = rowB.getValue(columnId) as number;
      return a - b;
    }
  },
  {
    accessorKey: 'tags',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButtonEnd}
        >
          Tags
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const tags = row.getValue('tags') as string[];
      const [showAllTags, setShowAllTags] = React.useState(false);

      if (!tags || tags.length === 0)
        return <div className={tableStyles.cell.base}></div>;

      const displayTags = showAllTags ? tags : tags.slice(0, 5);
      const remainingCount = tags.length - 5;

      return (
        <div className="flex flex-wrap gap-1 items-center">
          {displayTags.map((tag, index) => (
            <a
              key={index}
              href={`/tags/${encodeURIComponent(tag)}`}
              className="px-2 py-0.5 text-xs rounded-full bg-[#1652f0]/10 text-[#1652f0] border border-[#1652f0]/20 hover:bg-[#1652f0]/20 transition-colors"
            >
              {tag}
            </a>
          ))}
          {remainingCount > 0 && (
            <button
              onClick={() => setShowAllTags(!showAllTags)}
              className="px-2 py-0.5 text-xs rounded-full bg-[#1652f0]/5 text-[#1652f0]/90 hover:bg-[#1652f0]/10 transition-colors"
            >
              {showAllTags ? '-' : `+${remainingCount}`}
            </button>
          )}
        </div>
      );
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = (rowA.getValue(columnId) as string[]) || [];
      const b = (rowB.getValue(columnId) as string[]) || [];
      return a.join(',').localeCompare(b.join(','));
    }
  },
  {
    accessorKey: 'creator_name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          Creator
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const creatorName = row.getValue('creator_name') as string;
      if (!creatorName || creatorName === 'None')
        return <div className={tableStyles.cell.base}></div>;

      return (
        <div className={tableStyles.cell.base}>
          <a
            href={`/creators/${encodeURIComponent(creatorName)}`}
            className={tableStyles.cell.link}
          >
            {creatorName}
          </a>
        </div>
      );
    }
  }
];
