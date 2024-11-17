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
} from '@/components/ui/Dashboard/Table';

import { Button } from '@/components/ui/Button/Button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/Dashboard/Select';

import { Card, CardContent } from '@/components/ui/Dashboard/Card';

// Remove TraderData interface
interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  tableType?: 'positions' | 'traderPnl';
  showMobileCards?: boolean; // New prop
}

export function DataTable<TData, TValue>({
  columns,
  data,
  sorting,
  onSortingChange,
  tableType,
  showMobileCards = false // Default to false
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

  // Log the incoming data
  React.useEffect(() => {
    console.log(`${tableType} data:`, data);
  }, [data, tableType]);

  const tableData = React.useMemo(() => {
    if (tableType === 'positions') {
      const sorted = [...data].sort((a, b) => {
        const aValue = (a as any).current_value;
        const bValue = (b as any).current_value;
        return bValue - aValue; // Descending order
      });
      return sorted.slice(0, 100);
    }
    return data; // For traderPnl, use the data as is
  }, [data, tableType]);

  const pagination = React.useMemo(
    () => ({
      pageIndex,
      pageSize
    }),
    [pageIndex, pageSize]
  );

  const table = useReactTable({
    data: tableData, // Use tableData instead of sortedAndLimitedData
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
      {/* Table view */}
      <div
        className={
          showMobileCards
            ? 'rounded-md border hidden sm:block'
            : 'rounded-md border'
        }
      >
        <Table className="text-xs">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  if (tableType === 'positions' && header.id === 'trader') {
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
                    if (
                      tableType === 'positions' &&
                      cell.column.id === 'trader'
                    ) {
                      return null;
                    }

                    // Updated handling for the trader_name column
                    if (cell.column.id === 'trader_name') {
                      const trader = (row.original as any).trader;
                      const traderName = (row.original as any).trader_name;
                      return (
                        <TableCell key={cell.id} className="py-1">
                          <a
                            href={`https://polymarket.com/profile/${trader}`}
                            className="text-xs text-blue-600 hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                            title={traderName}
                          >
                            {traderName}
                          </a>
                        </TableCell>
                      );
                    }

                    // Update the rendering for numeric values
                    if (
                      [
                        'current_value',
                        'invested_usd',
                        'overall_gain_usd',
                        'realized_gain_usd',
                        'unrealized_gain_usd'
                      ].includes(cell.column.id)
                    ) {
                      const value = cell.getValue();
                      const numericValue =
                        typeof value === 'string'
                          ? parseFloat(value)
                          : (value as number);
                      const formatted = new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      }).format(numericValue);

                      return (
                        <TableCell
                          key={cell.id}
                          className={`py-1 text-right ${
                            [
                              'overall_gain_usd',
                              'realized_gain_usd',
                              'unrealized_gain_usd'
                            ].includes(cell.column.id)
                              ? numericValue >= 0
                                ? 'text-green-600'
                                : 'text-red-600'
                              : 'text-gray-900'
                          }`}
                        >
                          {formatted}
                        </TableCell>
                      );
                    }

                    // Add special handling for current_shares
                    if (cell.column.id === 'current_shares') {
                      const value = cell.getValue();
                      const numericValue =
                        typeof value === 'string'
                          ? parseFloat(value)
                          : (value as number);
                      const formatted = new Intl.NumberFormat('en-US', {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      }).format(numericValue);

                      return (
                        <TableCell key={cell.id} className="py-1 text-right">
                          {formatted}
                        </TableCell>
                      );
                    }

                    // For other fields
                    return (
                      <TableCell
                        key={cell.id}
                        className={`py-1 ${
                          cell.column.id === 'event_title' ||
                          cell.column.id === 'question'
                            ? 'text-left'
                            : 'text-right'
                        }`}
                      >
                        {flexRender(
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

      {/* Mobile card view - only show if showMobileCards is true */}
      {showMobileCards && (
        <div className="sm:hidden space-y-4">
          {table.getRowModel().rows.map((row) => (
            <Card key={row.id} className="overflow-hidden">
              <CardContent className="p-4">
                {row.getVisibleCells().map((cell) => {
                  if (
                    tableType === 'positions' &&
                    cell.column.id === 'trader'
                  ) {
                    return null;
                  }

                  // Updated handling for the trader_name column
                  if (cell.column.id === 'trader_name') {
                    const trader = (row.original as any).trader;
                    const traderName = (row.original as any).trader_name;
                    return (
                      <TableCell key={cell.id} className="py-1">
                        <a
                          href={`https://polymarket.com/profile/${trader}`}
                          className="text-xs text-blue-600 hover:underline"
                          target="_blank"
                          rel="noopener noreferrer"
                          title={traderName}
                        >
                          {traderName}
                        </a>
                      </TableCell>
                    );
                  }

                  // Update the rendering for numeric values
                  if (
                    [
                      'current_value',
                      'invested_usd',
                      'overall_gain_usd',
                      'realized_gain_usd',
                      'unrealized_gain_usd'
                    ].includes(cell.column.id)
                  ) {
                    const value = cell.getValue();
                    const numericValue =
                      typeof value === 'string'
                        ? parseFloat(value)
                        : (value as number);
                    const formatted = new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'USD',
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    }).format(numericValue);

                    return (
                      <TableCell
                        key={cell.id}
                        className={`py-1 text-right ${
                          [
                            'overall_gain_usd',
                            'realized_gain_usd',
                            'unrealized_gain_usd'
                          ].includes(cell.column.id)
                            ? numericValue >= 0
                              ? 'text-green-600'
                              : 'text-red-600'
                            : 'text-gray-900'
                        }`}
                      >
                        {formatted}
                      </TableCell>
                    );
                  }

                  // Add special handling for current_shares
                  if (cell.column.id === 'current_shares') {
                    const value = cell.getValue();
                    const numericValue =
                      typeof value === 'string'
                        ? parseFloat(value)
                        : (value as number);
                    const formatted = new Intl.NumberFormat('en-US', {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    }).format(numericValue);

                    return (
                      <TableCell key={cell.id} className="py-1 text-right">
                        {formatted}
                      </TableCell>
                    );
                  }

                  // For other fields
                  return (
                    <TableCell
                      key={cell.id}
                      className={`py-1 ${
                        cell.column.id === 'event_title' ||
                        cell.column.id === 'question'
                          ? 'text-left'
                          : 'text-right'
                      }`}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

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
