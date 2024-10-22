'use client';

import React from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  ColumnFiltersState,
  getFilteredRowModel,
  VisibilityState,
  PaginationState,
  OnChangeFn
} from '@tanstack/react-table';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from './table';

import { Button } from '../Button/Button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from './select';

import { Card, CardContent } from './card'; // Add this import
import { SortDesc } from 'lucide-react'; // Add this import

// Remove TraderData interface
interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  sorting,
  onSortingChange
}: DataTableProps<TData, TValue>) {
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [{ pageIndex, pageSize }, setPagination] =
    React.useState<PaginationState>({
      pageIndex: 0,
      pageSize: 10
    });
  const [showSortOptions, setShowSortOptions] = React.useState(false);

  // Sort data by current_value in descending order and limit to top 100 results
  const sortedAndLimitedData = React.useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      const aValue = (a as any).current_value;
      const bValue = (b as any).current_value;
      return bValue - aValue; // Descending order
    });
    return sorted.slice(0, 100);
  }, [data]);

  const pagination = React.useMemo(
    () => ({
      pageIndex,
      pageSize
    }),
    [pageIndex, pageSize]
  );

  const table = useReactTable({
    data: sortedAndLimitedData, // Use the sorted and limited data
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: onSortingChange,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      pagination
    }
  });

  // Function to truncate trader name
  const truncateTraderName = (name: string) => {
    if (name.length <= 12) return name;
    return `${name.slice(0, 11)}...`;
  };

  const handleSort = (columnId: string) => {
    const column = table.getColumn(columnId);
    if (column) {
      column.toggleSorting();
    }
  };

  return (
    <div>
      {/* Table view for larger screens */}
      <div className="rounded-md border hidden sm:block">
        <Table className="text-xs">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  // Skip Trader and Trader Name columns
                  if (header.id === 'trader' || header.id === 'question_slug') {
                    return null;
                  }
                  return (
                    <TableHead key={header.id} className="h-16 px-0">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => {
                    // Skip Trader and Trader Name cells
                    if (
                      cell.column.id === 'trader' ||
                      cell.column.id === 'question_slug'
                    ) {
                      return null;
                    }

                    // Add special handling for the question column
                    if (cell.column.id === 'event_title') {
                      return (
                        <TableCell key={cell.id} className="py-1">
                          <a
                            href={`https://polymarket.com/event/${row.getValue('question_slug')}`}
                            className="text-xs text-blue-600 hover:underline"
                            target="_blank"
                          >
                            {row.getValue('event_title')}
                          </a>
                        </TableCell>
                      );
                    }

                    // Updated handling for the trader_name column
                    if (cell.column.id === 'trader_name') {
                      const fullName = row.getValue('trader_name') as string;
                      const displayName = truncateTraderName(fullName);
                      return (
                        <TableCell key={cell.id} className="py-1">
                          <a
                            href={`https://polymarket.com/profile/${row.getValue('trader')}`}
                            className="text-xs text-blue-600 hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                            title={fullName} // Add full name as title for hover effect
                          >
                            {displayName}
                          </a>
                        </TableCell>
                      );
                    }

                    // For other fields
                    return (
                      <TableCell
                        key={cell.id}
                        className={`py-1 ${
                          cell.column.id === 'event_title'
                            ? 'text-left'
                            : 'text-right'
                        } ${
                          cell.column.id.includes('gain')
                            ? Number(cell.getValue()) > 0
                              ? 'text-green-600'
                              : Number(cell.getValue()) < 0
                                ? 'text-red-600'
                                : 'text-gray-900'
                            : 'text-gray-900'
                        }`}
                      >
                        {cell.column.id === 'current_value' ||
                        cell.column.id.includes('usd')
                          ? `$${Number(cell.getValue()).toLocaleString(
                              undefined,
                              {
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 0
                              }
                            )}`
                          : cell.column.id === 'current_shares'
                            ? Number(cell.getValue()).toLocaleString(
                                undefined,
                                {
                                  minimumFractionDigits: 0,
                                  maximumFractionDigits: 0
                                }
                              )
                            : cell.column.id.includes('gain') ||
                                cell.column.id.includes('loss')
                              ? `${Number(cell.getValue()).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
                              : flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Updated Card view for mobile screens */}
      <div className="sm:hidden space-y-4">
        <div className="flex justify-between items-center mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSortOptions(!showSortOptions)}
            className="flex items-center"
          >
            <SortDesc className="mr-2 h-4 w-4" />
            {showSortOptions ? 'Hide' : 'Show'} Sort Options
          </Button>
        </div>

        {showSortOptions && (
          <div className="flex flex-wrap gap-2 mb-4">
            {table.getHeaderGroups().flatMap((headerGroup) =>
              headerGroup.headers.map((header) => {
                if (header.id === 'trader' || header.id === 'question_slug') {
                  return null;
                }
                return (
                  <Button
                    key={header.id}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSort(header.id)}
                    className={header.column.getIsSorted() ? 'bg-gray-200' : ''}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </Button>
                );
              })
            )}
          </div>
        )}

        {table.getRowModel().rows.map((row) => (
          <Card key={row.id} className="overflow-hidden">
            <CardContent className="p-4">
              {row.getVisibleCells().map((cell) => {
                if (
                  cell.column.id === 'trader' ||
                  cell.column.id === 'question_slug'
                ) {
                  return null;
                }
                const column = cell.column.columnDef as ColumnDef<
                  TData,
                  TValue
                >;
                const header =
                  typeof column.header === 'function'
                    ? column.header({ column } as any)
                    : column.header;

                const headerText =
                  typeof header === 'string'
                    ? header
                    : header?.props?.children?.[0] || column.id;

                // Keep special handling for question
                if (cell.column.id === 'event_title') {
                  return (
                    <div key={cell.id} className="mb-3">
                      <a
                        href={`https://polymarket.com/event/${row.getValue('question_slug')}`}
                        className="text-sm text-blue-600 hover:underline"
                        target="_blank"
                      >
                        {row.getValue('event_title')}
                      </a>
                    </div>
                  );
                }

                // Updated handling for trader_name
                if (cell.column.id === 'trader_name') {
                  const fullName = row.getValue('trader_name') as string;
                  const displayName = truncateTraderName(fullName);
                  return (
                    <div key={cell.id} className="mb-3">
                      <span className="text-sm font-medium text-gray-500">
                        Trader:{' '}
                      </span>
                      <a
                        href={`https://polymarket.com/profile/${row.getValue('trader')}`}
                        className="text-sm text-blue-600 hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                        title={fullName} // Add full name as title for hover effect
                      >
                        {displayName}
                      </a>
                    </div>
                  );
                }

                // For other fields
                return (
                  <div key={cell.id} className="flex justify-between py-1">
                    <span className="text-sm font-medium text-gray-500">
                      {headerText}:
                    </span>
                    <span
                      className={`text-sm font-semibold ${
                        cell.column.id.includes('gain')
                          ? Number(cell.getValue()) > 0
                            ? 'text-green-600'
                            : Number(cell.getValue()) < 0
                              ? 'text-red-600'
                              : 'text-gray-900'
                          : 'text-gray-900'
                      }`}
                    >
                      {cell.column.id === 'current_value' ||
                      cell.column.id.includes('usd')
                        ? `$${Number(cell.getValue()).toLocaleString(
                            undefined,
                            {
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0
                            }
                          )}`
                        : cell.column.id === 'current_shares'
                          ? Number(cell.getValue()).toLocaleString(undefined, {
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0
                            })
                          : cell.column.id.includes('gain') ||
                              cell.column.id.includes('loss')
                            ? `${Number(cell.getValue()).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
                            : flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                    </span>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination controls */}
      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium">Rows per page</p>
          <Select
            value={`${pagination.pageSize}`}
            onValueChange={(value: string) => {
              table.setPageSize(Number(value));
            }}
          >
            <SelectTrigger className="h-8 w-[70px]">
              <SelectValue placeholder={pagination.pageSize} />
            </SelectTrigger>
            <SelectContent side="top">
              {[10, 20, 30, 40, 50].map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} of{' '}
            {table.getPageCount()}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
