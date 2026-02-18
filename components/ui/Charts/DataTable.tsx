'use client';

import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
  OnChangeFn,
  PaginationState,
  ExpandedState,
  getExpandedRowModel
} from '@tanstack/react-table';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/Table';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Button } from '@/components/ui/Button/Button';
import { motion } from 'framer-motion';
import React from 'react';
import { cn } from '@/utils';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  isLoading?: boolean;
  manualPagination?: boolean;
  pageCount?: number;
  pagination?: PaginationState;
  onPaginationChange?: OnChangeFn<PaginationState>;
  expanded?: ExpandedState;
  onExpandedChange?: OnChangeFn<ExpandedState>;
  getSubRows?: (originalRow: TData) => TData[] | undefined;
  noResultsMessage?: string;
  isError?: boolean;
  errorMessage?: string;
}

export const DataTable = React.memo(function DataTable<TData, TValue>({
  columns,
  data,
  sorting,
  onSortingChange,
  pageSize = 10,
  onPageSizeChange,
  isLoading = false,
  manualPagination = false,
  pageCount = -1,
  pagination,
  onPaginationChange,
  expanded,
  onExpandedChange,
  getSubRows,
  noResultsMessage = 'No results.',
  isError = false,
  errorMessage = 'Error loading data.'
}: DataTableProps<TData, TValue>) {
  // Validate columns prop
  if (!Array.isArray(columns)) {
    console.error('DataTable: columns prop must be an array');
    columns = [];
  }
  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      ...(manualPagination ? { pagination } : {}),
      expanded
    },
    onSortingChange: onSortingChange as OnChangeFn<SortingState>,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    onExpandedChange: onExpandedChange as OnChangeFn<ExpandedState>,
    getSubRows: getSubRows,
    ...(manualPagination
      ? {
          manualPagination: true,
          pageCount,
          onPaginationChange
        }
      : {
          // Default client-side pagination
          getPaginationRowModel: getPaginationRowModel(),
          initialState: {
            pagination: {
              pageSize
            }
          }
        })
  });

  // sync pageSize changes
  React.useEffect(() => {
    if (pageSize !== table.getState().pagination.pageSize) {
      table.setPageSize(pageSize);
    }
  }, [pageSize, table]);

  // Calculate available page sizes based on data length
  const dataLength = data.length;
  const pageSizes = [10, 50, 100];
  const maxPageSize = Math.max(...pageSizes);
  const isPaginationDisabled = !manualPagination && dataLength <= 10;

  return (
    <div className="rounded overflow-hidden w-full max-w-[95vw] mx-auto border-2 border-gray-200 shadow-sm">
      <Table className="border-b-2 border-card-foreground/8 w-full">
        <TableHeader className="bg-gray-100">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow
              key={headerGroup.id}
              className="border-b-2 border-card-foreground/10"
            >
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead
                    key={header.id}
                    className={cn(
                      'font-bold h-6 px-2 text-left',
                      header.id !== 'favorite'
                        ? 'hover:bg-primary/20 transition-colors'
                        : ''
                    )}
                  >
                    <div className="flex items-center h-full whitespace-nowrap">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </div>
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody className="bg-white">
          {isError ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-red-500"
              >
                {errorMessage}
              </TableCell>
            </TableRow>
          ) : isLoading ? (
            <>
              {Array.from({ length: pageSize }).map((_, i) => (
                <motion.tr
                  key={`skeleton-${i}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b-2 border-card-foreground/8"
                >
                  {columns.map((_, j) => (
                    <TableCell
                      key={`skeleton-cell-${j}`}
                      className="py-1.5 px-2"
                    >
                      <div className="h-3 bg-gray-200/50 rounded animate-pulse" />
                    </TableCell>
                  ))}
                </motion.tr>
              ))}
            </>
          ) : table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row, i) => (
              <motion.tr
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={row.id}
                data-state={row.getIsSelected() && 'selected'}
                className="hover:bg-muted dark:hover:bg-muted border-b-2 border-card-foreground/8"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className="text-foreground/80 dark:text-foreground/90 group-hover:text-foreground transition-colors py-1.5 px-2"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </motion.tr>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-muted-foreground"
              >
                {noResultsMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <div className="flex items-center justify-between space-x-2 py-1.5 px-4 border-t border-muted/20 bg-primary/5">
        <div className="flex items-center space-x-2 px-4">
          <p className="text-xs font-medium text-muted-foreground">
            Rows per page
          </p>
          <Select
            disabled={isPaginationDisabled}
            onValueChange={(value) => {
              const newSize = Number(value);
              table.setPageSize(newSize);
              if (onPageSizeChange) {
                onPageSizeChange(newSize);
              }
            }}
          >
            <SelectTrigger className="h-8 w-[70px] border-border rounded text-muted-foreground bg-primary/10 hover:bg-muted dark:hover:bg-muted">
              <SelectValue
                placeholder={Math.min(
                  table.getState().pagination.pageSize,
                  maxPageSize
                )}
              />
            </SelectTrigger>
            <SelectContent className="bg-card border-muted">
              {pageSizes.map((pageSize) => (
                <SelectItem
                  key={pageSize}
                  value={`${pageSize}`}
                  className="text-muted-foreground hover:bg-muted/10 dark:hover:bg-muted/20"
                >
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-center text-xs font-medium text-muted-foreground">
          Page{' '}
          {new Intl.NumberFormat('en-US').format(
            table.getState().pagination.pageIndex + 1
          )}{' '}
          of {new Intl.NumberFormat('en-US').format(table.getPageCount())}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage() || isPaginationDisabled}
            className="border-border text-xs text-muted-foreground rounded bg-card-foreground/10 hover:bg-muted/10 dark:hover:bg-muted/20"
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage() || isPaginationDisabled}
            className="border-border text-xs text-muted-foreground rounded bg-card-foreground/20 hover:bg-muted/10 dark:hover:bg-muted/20"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}) as <TData, TValue>(props: DataTableProps<TData, TValue>) => JSX.Element;
