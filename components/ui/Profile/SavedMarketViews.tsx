'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { tableStyles } from '@/lib/table-styles';

export interface SavedMarketView {
  name: string;
  filters: {
    status?: 'active' | 'closed';
    tags?: string[];
    sort?: 'volume_asc' | 'volume_desc' | 'start_date_asc' | 'start_date_desc' | 'end_date_asc' | 'end_date_desc';
  };
}

const SavedMarketViews: ColumnDef<SavedMarketView>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className={tableStyles.headerButton}
        >
          View Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const viewName = row.getValue('name') as string;
      return (
        <div className={tableStyles.cell.base}>
          {viewName}
        </div>
      );
    }
  }
];

export default SavedMarketViews; 