import { ColumnDef, Row, Table } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Plus, Minus } from 'lucide-react';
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
  event_description: string;
  isGroupRow: boolean;
  subRows?: CombinedMarketData[];
}

// Helper function to render status tag - moved here for reuse if needed or keep inline
const renderStatusTag = (status: string) => {
  let bgColor = 'bg-gray-50 text-gray-700'; // Default/fallback
  if (status === 'open' || status === 'Active') {
    bgColor = 'bg-green-100 text-green-700';
  } else if (status === 'Upcoming') {
    bgColor = 'bg-blue-100 text-blue-700';
  } else if (
    status === 'resolved' ||
    status === 'Closed' ||
    status === 'expired'
  ) {
    bgColor = 'bg-red-100 text-red-700';
  }
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ml-2 whitespace-nowrap ${bgColor}`}
    >
      {status}
    </span>
  );
};

export const DashboardColumns = (): ColumnDef<CombinedMarketData>[] => [
  {
    accessorKey: 'event_title',
    header: ({
      column,
      table
    }: {
      column: any;
      table: Table<CombinedMarketData>;
    }) => {
      return (
        <div className="flex items-center">
          <Button
            onClick={() =>
              table.toggleAllRowsExpanded(!table.getIsAllRowsExpanded())
            }
            variant="ghost"
            size="sm"
            className="p-0.5 rounded-full hover:bg-gray-200 bg-gray-100 flex items-center justify-center w-5 h-5 mr-2"
            title={table.getIsAllRowsExpanded() ? 'Collapse All' : 'Expand All'}
          >
            {table.getIsAllRowsExpanded() ? (
              <Minus className="h-3 w-3 text-gray-600" />
            ) : (
              <Plus className="h-3 w-3 text-gray-600" />
            )}
          </Button>
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto"
          >
            Market
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }: { row: Row<CombinedMarketData> }) => {
      const market = row.original;
      // Determine link based on source
      const href =
        market.source?.toLowerCase() === 'polymarket'
          ? `/markets/${market.event_id.replace('_group', '')}`
          : market.source?.toLowerCase() === 'limitless'
            ? `https://limitless.exchange/markets/${market.event_slug}`
            : market.event_slug || '#';

      // Determine if external link
      const isExternal =
        market.source?.toLowerCase() === 'kalshi' ||
        market.source?.toLowerCase() === 'limitless';

      if (market.isGroupRow) {
        // This is a group row (event title)
        return (
          <div className="flex items-center min-w-[300px]">
            <Button
              onClick={() => row.toggleExpanded()}
              variant="ghost"
              size="sm"
              className="p-0.5 rounded-full hover:bg-gray-200 bg-gray-100 flex items-center justify-center w-5 h-5 mr-2"
            >
              {row.getIsExpanded() ? (
                <Minus className="h-3 w-3 text-gray-600" />
              ) : (
                <Plus className="h-3 w-3 text-gray-600" />
              )}
            </Button>
            {market.event_icon && (
              <img
                src={market.event_icon}
                alt={market.market_title}
                className="w-6 h-6 mr-2 rounded-full flex-shrink-0"
              />
            )}
            {market.source?.toLowerCase() === 'kalshi' ? (
              <a
                href={market.event_slug || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className={tableStyles.cell.link}
              >
                {market.market_title}
              </a>
            ) : market.source?.toLowerCase() === 'limitless' ? (
              <a
                href={`https://limitless.exchange/markets/${market.event_slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className={tableStyles.cell.link}
              >
                {market.market_title}
              </a>
            ) : market.source?.toLowerCase() === 'polymarket' ? (
              <Link
                href={`/markets/${market.event_id.replace('_group', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className={tableStyles.cell.link}
              >
                {market.market_title}
              </Link>
            ) : (
              // Mixed sources - no link, just display title
              <span className="text-gray-700 font-medium">
                {market.market_title}
              </span>
            )}
          </div>
        );
      } else {
        // This is a sub-row (individual market)
        const barColorClass =
          market.source?.toLowerCase() === 'polymarket'
            ? 'bg-blue-500'
            : market.source?.toLowerCase() === 'kalshi'
              ? 'bg-green-500'
              : market.source?.toLowerCase() === 'limitless'
                ? 'bg-gray-800'
                : 'bg-gray-500';

        // Updated priceTextColorClass logic
        let priceTextColorClass = 'text-gray-700 bg-gray-100'; // Default/fallback
        if (market.source?.toLowerCase() === 'polymarket') {
          priceTextColorClass = 'text-blue-700 bg-blue-100';
        } else if (market.source?.toLowerCase() === 'kalshi') {
          priceTextColorClass = 'text-green-700 bg-green-100';
        } else if (market.source?.toLowerCase() === 'limitless') {
          priceTextColorClass = 'text-gray-900 bg-gray-200';
        }

        return (
          <div className="flex items-center justify-between min-w-[450px] pl-8">
            <div className="flex items-center flex-grow mr-3 overflow-hidden">
              {market.event_icon && (
                <img
                  src={market.event_icon}
                  alt={market.event_title}
                  className="w-4 h-4 mr-1.5 rounded-full flex-shrink-0"
                />
              )}
              <div className="flex-1 overflow-hidden">
                <div className="flex items-center">
                  {isExternal ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${tableStyles.cell.link} truncate`}
                      title={market.market_title}
                    >
                      {market.market_title}
                    </a>
                  ) : (
                    <Link
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${tableStyles.cell.link} truncate`}
                      title={market.market_title}
                    >
                      {market.market_title}
                    </Link>
                  )}
                  {market.market_status && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ml-2 whitespace-nowrap ${
                        market.market_status === 'open' ||
                        market.market_status === 'Active'
                          ? 'bg-green-100 text-green-700'
                          : market.market_status === 'Upcoming'
                            ? 'bg-blue-100 text-blue-700'
                            : market.market_status === 'resolved' ||
                                market.market_status === 'Closed' ||
                                market.market_status === 'expired'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-gray-50 text-gray-700'
                      }`}
                    >
                      {market.market_status}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="w-44 flex-shrink-0 ml-2">
              <div className="flex items-center justify-between text-xs text-gray-600 mb-0.5">
                <span
                  className="truncate w-1/3 text-left"
                  title={market.outcome_2_title}
                >
                  {market.outcome_2_title || 'N/A'}
                </span>
                <span
                  className={`font-medium px-1.5 py-0.5 rounded-full text-xs tabular-nums ${priceTextColorClass}`}
                >
                  {market.outcome_1_price != null
                    ? `$${market.outcome_1_price.toFixed(2)}`
                    : '-'}
                </span>
                <span
                  className="truncate w-1/3 text-right"
                  title={market.outcome_1_title}
                >
                  {market.outcome_1_title || 'N/A'}
                </span>
              </div>
              <div className="h-2 relative bg-gray-200 rounded-md overflow-hidden">
                <div
                  className={`h-full rounded-md ${barColorClass}`}
                  style={{
                    width: `${market.outcome_1_price != null ? market.outcome_1_price * 100 : 50}%`
                  }}
                ></div>
              </div>
            </div>
          </div>
        );
      }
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
    cell: ({ row }: { row: Row<CombinedMarketData> }) => {
      const market = row.original;

      if (market.isGroupRow) {
        const subRows = market.subRows;
        if (subRows && subRows.length > 0) {
          const firstSource = subRows[0].source?.toLowerCase();
          const allSameSource = subRows.every(
            (subMarket) => subMarket.source?.toLowerCase() === firstSource
          );

          if (allSameSource && firstSource === 'polymarket') {
            return (
              <div className="flex items-center justify-start w-[100px]">
                <Link
                  href={`/markets/${market.event_id.replace('_group', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Image
                    src="/polymarket-logo.png"
                    alt="Polymarket Logo"
                    width={80}
                    height={16}
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                  />
                </Link>
              </div>
            );
          } else if (allSameSource && firstSource === 'kalshi') {
            const kalshiMarket = subRows.find(
              (m) => m.source?.toLowerCase() === 'kalshi'
            );
            return (
              <div className="flex items-center justify-start w-[100px]">
                <a
                  href={kalshiMarket?.event_slug || market.event_slug || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Image
                    src="/kalshi.svg"
                    alt="Kalshi Logo"
                    width={40}
                    height={8}
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                  />
                </a>
              </div>
            );
          } else if (allSameSource && firstSource === 'limitless') {
            return (
              <div className="flex items-center justify-start w-[100px]">
                <a
                  href={`https://limitless.exchange/markets/${market.event_slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Image
                    src="/limitless.jpeg"
                    alt="Limitless Logo"
                    width={80}
                    height={20}
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                  />
                </a>
              </div>
            );
          } else {
            // Mixed sources - show all unique logos
            const uniqueSources = Array.from(
              new Set(
                subRows
                  .map((subMarket) => subMarket.source?.toLowerCase())
                  .filter(Boolean)
              )
            );
            return (
              <div className="flex items-center justify-start w-[200px] gap-1">
                {uniqueSources.includes('polymarket') && (
                  <Link
                    href={`/markets/${subRows.find((m) => m.source?.toLowerCase() === 'polymarket')?.event_id || market.event_id.replace('_group', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Image
                      src="/polymarket-logo.png"
                      alt="Polymarket Logo"
                      width={80}
                      height={16}
                      className="flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  </Link>
                )}
                {uniqueSources.includes('kalshi') && (
                  <a
                    href={
                      subRows.find((m) => m.source?.toLowerCase() === 'kalshi')
                        ?.event_slug ||
                      market.event_slug ||
                      '#'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Image
                      src="/kalshi.svg"
                      alt="Kalshi Logo"
                      width={40}
                      height={8}
                      className="flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  </a>
                )}
                {uniqueSources.includes('limitless') && (
                  <a
                    href={`https://limitless.exchange/markets/${subRows.find((m) => m.source?.toLowerCase() === 'limitless')?.event_slug || market.event_slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Image
                      src="/limitless.jpeg"
                      alt="Limitless Logo"
                      width={80}
                      height={20}
                      className="flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  </a>
                )}
              </div>
            );
          }
        } else {
          return (
            <div className="text-xs text-gray-500 min-w-[100px] text-center">
              N/A
            </div>
          );
        }
      }

      // For sub-rows (actual markets)
      const source = market.source as string;
      if (source?.toLowerCase() === 'polymarket') {
        return (
          <div className="flex items-center justify-start w-[100px]">
            <Link
              href={`/markets/${market.event_id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/polymarket-logo.png"
                alt="Polymarket Logo"
                width={80}
                height={16}
                className="cursor-pointer hover:opacity-80 transition-opacity"
              />
            </Link>
          </div>
        );
      } else if (source?.toLowerCase() === 'kalshi') {
        return (
          <div className="flex items-center justify-start w-[100px]">
            <a
              href={market.event_slug || '#'}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/kalshi.svg"
                alt="Kalshi Logo"
                width={40}
                height={8}
                className="cursor-pointer hover:opacity-80 transition-opacity"
              />
            </a>
          </div>
        );
      } else if (source?.toLowerCase() === 'limitless') {
        return (
          <div className="flex items-center justify-start w-[100px]">
            <a
              href={`https://limitless.exchange/markets/${market.event_slug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/limitless.jpeg"
                alt="Limitless Logo"
                width={80}
                height={20}
                className="cursor-pointer hover:opacity-80 transition-opacity"
              />
            </a>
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
    accessorKey: 'market_volume',
    header: ({
      column,
      table
    }: {
      column: any;
      table: Table<CombinedMarketData>;
    }) => {
      return (
        <div className="flex items-center justify-end w-full">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto text-right"
          >
            Volume
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({
      row,
      table
    }: {
      row: Row<CombinedMarketData>;
      table: Table<CombinedMarketData>;
    }) => {
      const market = row.original;
      const volume = market.market_volume as number;
      const allPageRows = table.getRowModel().rows;
      let maxVolume = 0;

      if (market.isGroupRow) {
        const groupRowsOnPage = allPageRows.filter(
          (r) => r.original.isGroupRow && r.original.market_volume != null
        );
        maxVolume = Math.max(
          0,
          ...groupRowsOnPage.map((r) => r.original.market_volume!)
        );
      } else {
        const subRowsOnPage = allPageRows.filter(
          (r) => !r.original.isGroupRow && r.original.market_volume != null
        );
        maxVolume = Math.max(
          0,
          ...subRowsOnPage.map((r) => r.original.market_volume!)
        );
      }

      const percentage =
        maxVolume > 0 && volume != null ? (volume / maxVolume) * 100 : 0;

      let barColorClass = 'bg-gray-500'; // Default for Mixed or N/A source on group

      if (market.isGroupRow && market.subRows) {
        // For group rows, check if sources are mixed
        const uniqueSources = Array.from(
          new Set(
            market.subRows
              .map((subMarket) => subMarket.source?.toLowerCase())
              .filter(Boolean)
          )
        );
        if (uniqueSources.length > 1) {
          // Mixed sources - use data-neutral color
          barColorClass = 'bg-gray-500';
        } else if (uniqueSources.length === 1) {
          // Single source - use source-specific color
          const source = uniqueSources[0];
          if (source === 'polymarket') {
            barColorClass = 'bg-blue-500';
          } else if (source === 'kalshi') {
            barColorClass = 'bg-green-500';
          } else if (source === 'limitless') {
            barColorClass = 'bg-gray-800';
          }
        }
      } else {
        // For individual market rows
        if (market.source?.toLowerCase() === 'polymarket') {
          barColorClass = 'bg-blue-500';
        } else if (market.source?.toLowerCase() === 'kalshi') {
          barColorClass = 'bg-green-500';
        } else if (market.source?.toLowerCase() === 'limitless') {
          barColorClass = 'bg-gray-800';
        }
      }

      return (
        <div className="min-w-[120px] py-0.5 pr-2">
          <div className="text-xs text-gray-700 text-right font-medium tabular-nums mb-0.5">
            {volume != null ? `$${Math.round(volume).toLocaleString()}` : 'N/A'}
          </div>
          <div className="relative w-full h-2 bg-gray-300 rounded">
            <div
              className={`absolute top-0 left-0 h-full ${barColorClass} rounded`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  },
  {
    accessorKey: 'market_open_interest',
    header: ({
      column,
      table
    }: {
      column: any;
      table: Table<CombinedMarketData>;
    }) => {
      return (
        <div className="flex items-center justify-end w-full">
          <Button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent p-0 h-auto text-right"
          >
            Open Interest
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({
      row,
      table
    }: {
      row: Row<CombinedMarketData>;
      table: Table<CombinedMarketData>;
    }) => {
      const market = row.original;
      const openInterest = market.market_open_interest as number;
      const allPageRows = table.getRowModel().rows;
      let maxOI = 0;

      if (market.isGroupRow) {
        const groupRowsOnPage = allPageRows.filter(
          (r) =>
            r.original.isGroupRow && r.original.market_open_interest != null
        );
        maxOI = Math.max(
          0,
          ...groupRowsOnPage.map((r) => r.original.market_open_interest!)
        );
      } else {
        const subRowsOnPage = allPageRows.filter(
          (r) =>
            !r.original.isGroupRow && r.original.market_open_interest != null
        );
        maxOI = Math.max(
          0,
          ...subRowsOnPage.map((r) => r.original.market_open_interest!)
        );
      }

      const percentage =
        maxOI > 0 && openInterest != null ? (openInterest / maxOI) * 100 : 0;

      let barColorClass = 'bg-gray-500'; // Default for Mixed or N/A source on group

      if (market.isGroupRow && market.subRows) {
        // For group rows, check if sources are mixed
        const uniqueSources = Array.from(
          new Set(
            market.subRows
              .map((subMarket) => subMarket.source?.toLowerCase())
              .filter(Boolean)
          )
        );
        if (uniqueSources.length > 1) {
          // Mixed sources - use data-neutral color
          barColorClass = 'bg-gray-500';
        } else if (uniqueSources.length === 1) {
          // Single source - use source-specific color
          const source = uniqueSources[0];
          if (source === 'polymarket') {
            barColorClass = 'bg-blue-500';
          } else if (source === 'kalshi') {
            barColorClass = 'bg-green-500';
          } else if (source === 'limitless') {
            barColorClass = 'bg-gray-800';
          }
        }
      } else {
        // For individual market rows
        if (market.source?.toLowerCase() === 'polymarket') {
          barColorClass = 'bg-blue-500';
        } else if (market.source?.toLowerCase() === 'kalshi') {
          barColorClass = 'bg-green-500';
        } else if (market.source?.toLowerCase() === 'limitless') {
          barColorClass = 'bg-gray-800';
        }
      }

      return (
        <div className="min-w-[120px] py-0.5 pr-2">
          <div className="text-xs text-gray-700 text-right font-medium tabular-nums mb-0.5">
            {openInterest != null
              ? `$${Math.round(openInterest).toLocaleString()}`
              : 'N/A'}
          </div>
          <div className="relative w-full h-2 bg-gray-300 rounded">
            <div
              className={`absolute top-0 left-0 h-full ${barColorClass} rounded`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    }
  },
  // {
  //   accessorKey: 'event_start_date',
  //   header: ({ column }) => {
  //     return (
  //       <Button
  //         onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
  //         className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
  //       >
  //         Start Date
  //         <ArrowUpDown className="ml-2 h-4 w-4" />
  //       </Button>
  //     );
  //   },
  //   cell: ({ row }: { row: Row<CombinedMarketData> }) => {
  //     const market = row.original;

  //     if (market.isGroupRow) {
  //       const startDate = market.event_start_date;
  //       return (
  //         <div className="text-xs text-gray-700 min-w-[125px]">
  //           {startDate
  //             ? new Date(startDate).toLocaleDateString('en-US', {
  //                 year: 'numeric',
  //                 month: '2-digit',
  //                 day: '2-digit'
  //               })
  //             : ''}
  //         </div>
  //       );
  //     } else {
  //       // Empty for sub-rows (individual markets)
  //       return <div className="min-w-[125px]"></div>;
  //     }
  //   }
  // },
  {
    accessorKey: 'event_end_date',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent"
        >
          Ends
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }: { row: Row<CombinedMarketData> }) => {
      const market = row.original;

      if (market.isGroupRow) {
        const endDate = market.event_end_date;
        return (
          <div className="text-xs text-gray-700 min-w-[120px]">
            {endDate
              ? new Date(endDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit'
                })
              : ''}
          </div>
        );
      } else {
        // Empty for sub-rows (individual markets)
        return <div className="min-w-[120px]"></div>;
      }
    }
  },
  {
    accessorKey: 'event_tags',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent min-w-[150px]"
        >
          Tags
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }: { row: Row<CombinedMarketData> }) => {
      const market = row.original;

      if (market.isGroupRow) {
        const tags = market.event_tags;
        const [showAllTags, setShowAllTags] = React.useState(false);

        if (!tags || tags.length === 0)
          return <div className="text-sm text-gray-500 min-w-[100px]"></div>;

        // Sort tags alphabetically
        const sortedTags = [...tags].sort((a, b) => a.localeCompare(b));
        const displayTags = showAllTags ? sortedTags : sortedTags.slice(0, 1);
        const remainingCount = tags.length - 1;

        return (
          <div className="flex flex-wrap gap-1 items-center min-w-[100px]">
            {displayTags.map((tag, index) => (
              <a
                key={index}
                href={`/tags/${encodeURIComponent(tag)}`}
                className="px-2 py-0.5 text-xs rounded-full bg-[#191919]/10 text-[#191919] hover:bg-[#191919]/20 transition-colors"
              >
                {tag}
              </a>
            ))}
            {remainingCount > 0 && (
              <button
                onClick={() => setShowAllTags(!showAllTags)}
                className="px-2 py-0.5 text-xs rounded-full bg-[#191919]/5 text-[#191919]/90 hover:bg-[#191919]/10 transition-colors"
              >
                {showAllTags ? '-' : `+${remainingCount}`}
              </button>
            )}
          </div>
        );
      } else {
        // Empty for sub-rows (individual markets)
        return <div className="min-w-[100px]"></div>;
      }
    },
    sortingFn: (rowA, rowB, columnId) => {
      const a = (rowA.getValue(columnId) as string[]) || [];
      const b = (rowB.getValue(columnId) as string[]) || [];
      return a.join(',').localeCompare(b.join(','));
    }
  },
  {
    accessorKey: 'event_description',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="font-medium text-xs text-gray-500 hover:text-gray-700 bg-transparent hover:bg-transparent min-w-[400px]"
        >
          Description
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }: { row: Row<CombinedMarketData> }) => {
      const market = row.original;

      if (market.isGroupRow) {
        const description = market.event_description;
        const [showFullDescription, setShowFullDescription] =
          React.useState(false);

        if (!description || description.trim() === '') {
          return <div className="text-sm text-gray-500 min-w-[350px]"></div>;
        }

        const maxLength = 50;
        const shouldTruncate = description.length > maxLength;
        const displayDescription =
          shouldTruncate && !showFullDescription
            ? description.substring(0, maxLength) + '...'
            : description;

        return (
          <div className="min-w-[400px] max-w-[500px]">
            <p className="text-xs text-gray-700 leading-relaxed">
              {displayDescription}
              {shouldTruncate && (
                <button
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="text-xs text-blue-600 hover:text-blue-800 ml-1 underline"
                >
                  {showFullDescription ? 'Less' : 'More'}
                </button>
              )}
            </p>
          </div>
        );
      } else {
        // Empty for sub-rows (individual markets)
        return <div className="min-w-[200px]"></div>;
      }
    }
  }
];
