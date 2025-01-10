import React from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Item } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { DetailColumns } from '@/components/ui/Markets/DetailColumns';

interface TagPositionsProps {
  positions: Item[];
  isLoadingPositions: boolean;
  positionsSorting: SortingState;
  setPositionsSorting: OnChangeFn<SortingState>;
}

export function TagPositions({
  positions,
  isLoadingPositions,
  positionsSorting,
  setPositionsSorting
}: TagPositionsProps) {
  return (
    <>
      <h2 className="text-2xl font-bold mb-4 text-black">Positions</h2>
      <p className="text-gray-500 mb-4">
        Shows top 10,000 positions by absolute PnL value.
      </p>
      {isLoadingPositions ? (
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-orange-500" />
          <p className="text-gray-500 mt-4">Give me 5 seconds...</p>
        </div>
      ) : (
        <div>
          <DataTable
            columns={DetailColumns}
            data={positions}
            sorting={positionsSorting}
            onSortingChange={setPositionsSorting}
          />
        </div>
      )}
    </>
  );
}
