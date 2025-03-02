'use client';

import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
  OnChangeFn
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
} from '@/components/ui/Select';
import { Button } from '@/components/ui/Button/Button';
import { motion } from "framer-motion";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  sorting,
  onSortingChange,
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
      // sorting: sorting || [{ id: 'overall_gain_usd', desc: true }]
    },
    onSortingChange: onSortingChange as OnChangeFn<SortingState>,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 10
      }
    }
  });

  // Calculate available page sizes based on data length
  const dataLength = data.length;
  const pageSizes = [10, 50, 100].filter(size => size <= dataLength || size === 10);
  const maxPageSize = Math.max(...pageSizes);
  const isPaginationDisabled = dataLength <= 10;

  return (
    <div className="rounded-xl overflow-hidden w-full max-w-[95vw]">
      <Table className="border-b-2 border-card-foreground/8">
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-muted/10 dark:hover:bg-muted/20 border-b-2 border-card-foreground/10">
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead
                    key={header.id}
                    className="font-bold h-12 px-6 text-left"
                  >
                    <div className="flex items-center h-full whitespace-nowrap">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </div>
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row, i) => (
              <motion.tr
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                className="hover:bg-muted dark:hover:bg-muted border-b-2 border-card-foreground/8"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className="text-foreground/80 dark:text-foreground/90 group-hover:text-foreground transition-colors h-12 px-6"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </motion.tr>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <div className="flex items-center justify-between space-x-2 py-4 px-4 border-t border-muted/20">
        <div className="flex items-center space-x-2 px-4">
          <p className="text-sm font-medium text-muted-foreground">Rows per page</p>
          <Select disabled={isPaginationDisabled}>
            <SelectTrigger className="h-8 w-[70px] border-border rounded-xl text-muted-foreground bg-background hover:bg-muted dark:hover:bg-muted">
              <SelectValue placeholder={Math.min(table.getState().pagination.pageSize, maxPageSize)} />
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
        <div className="flex items-center justify-center text-sm font-medium text-muted-foreground">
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
            className="border-border text-muted-foreground rounded-xl bg-card-foreground/10 hover:bg-muted/10 dark:hover:bg-muted/20"
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage() || isPaginationDisabled}
            className="border-borer text-muted-foreground rounded-xl bg-card-foreground/20 hover:bg-muted/10 dark:hover:bg-muted/20"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}