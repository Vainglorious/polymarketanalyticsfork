import React from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { Item } from '@/utils/types';
import { Loader2 } from 'lucide-react';
import { DetailColumns } from '@/components/ui/Markets/DetailColumns';

interface CreatorPositionsProps {
  positions: Item[];
  isLoadingPositions: boolean;
  isError: boolean;
  positionsSorting: SortingState;
  setPositionsSorting: OnChangeFn<SortingState>;
}

export function CreatorPositions({
  positions,
  isLoadingPositions,
  isError,
  positionsSorting,
  setPositionsSorting
}: CreatorPositionsProps) {
  return (
    <>
      <h2 className="text-2xl font-display mb-6 text-gray-800 border-b pb-2 border-gray-200">
        All Positions
      </h2>
      {isLoadingPositions ? (
        <div className="flex flex-col justify-center items-center h-64">
          <Loader2 className="h-32 w-32 animate-spin text-[#191919]" />
        </div>
      ) : (
        <div>
          <DataTable
            columns={DetailColumns({ showTraderTags: false })}
            data={isError ? [] : positions}
            sorting={positionsSorting}
            onSortingChange={setPositionsSorting}
            noResultsMessage="No positions found for this creator."
          />
          <p className="text-xs italic text-gray-500 mt-2">
            Note: Shows top 10,000 positions by absolute PnL value.
          </p>
        </div>
      )}
    </>
  );
}
