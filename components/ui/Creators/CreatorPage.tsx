'use client';

import React, { useState } from 'react';
import { SortingState, OnChangeFn } from '@tanstack/react-table';
import { StarIcon, Loader2 } from 'lucide-react';
import { CreatorMarkets } from '@/components/ui/Creators/CreatorMarkets';
import { TagPositions } from '@/components/ui/Tags/TagPositions';
import { TagWinnersLosers } from '@/components/ui/Tags/TagWinnersLosers';
import { TagStats } from '@/components/ui/Tags/TagStats';
import { usePolymarketData } from '@/context/DataContext';
import { usePrivy } from '@privy-io/react-auth';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

type Props = {
  params: {
    creator: string;
  };
};

export default function CreatorPageClient({ params }: Props) {
  const decodedCreator = decodeURIComponent(params.creator);
  const {
    creatorPositionsQuery,
    updateFavorite,
    isUpdatingFavorite,
    creatorDataQuery,
    marketStatsQuery
  } = usePolymarketData();

  const [showDialog, setShowDialog] = useState(false);
  const { authenticated, login } = usePrivy();

  // Get creator data with favorite status, enabling the query
  // Pass undefined for search and sorting as we need the full list here
  const { data: creatorData } = creatorDataQuery(undefined, undefined, true);

  // Simple check for favorite status
  const isFavorite = React.useMemo(() => {
    return creatorData?.some(
      (creator: any) =>
        creator.creator_name === decodedCreator && creator.isFavorite
    );
  }, [creatorData, decodedCreator]);

  const handleFavoriteClick = async () => {
    if (!authenticated) {
      setShowDialog(true);
      return;
    }

    try {
      await updateFavorite({
        creatorId: decodedCreator,
        isFavorite: !isFavorite
      });
    } catch (error) {
      console.error('Error updating favorite:', error);
    }
  };

  const {
    data: marketStatsData = [],
    isLoading: isLoadingStats,
    isError: isMarketDataError
  } = marketStatsQuery({ creator: decodedCreator });

  const {
    data: positionsData = [],
    isLoading: isLoadingPositions,
    isError: isPositionsError
  } = creatorPositionsQuery(decodedCreator);

  // Extract positions array from response data
  const positions = positionsData?.data || [];

  const [sortingStates, setSortingStates] = useState({
    markets: [{ id: 'volume', desc: true }] as SortingState,
    positions: [{ id: 'overall_gain_usd', desc: true }] as SortingState
  });

  const showError = isMarketDataError || isPositionsError;

  const handleMarketsSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSortingStates((prev) => ({
      ...prev,
      markets: typeof updater === 'function' ? updater(prev.markets) : updater
    }));
  };

  const handlePositionsSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSortingStates((prev) => ({
      ...prev,
      positions:
        typeof updater === 'function' ? updater(prev.positions) : updater
    }));
  };

  return (
    <main>
      <div className="flex-grow bg-[#1652f0]">
        <div className="max-w-7xl mx-auto pt-4 sm:px-6 lg:px-8">
          <div className="px-4 py-2 sm:px-0">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 mb-6">
              <div className="col-span-1 sm:col-span-8">
                <div className="flex items-center gap-4">
                  <h2 className="text-4xl font-display text-white mb-2">
                    {decodedCreator}
                  </h2>
                  <button
                    onClick={handleFavoriteClick}
                    disabled={isUpdatingFavorite}
                    className="p-1 hover:bg-white/10 rounded-full"
                  >
                    {isUpdatingFavorite ? (
                      <Loader2 className="h-6 w-6 animate-spin text-white" />
                    ) : isFavorite ? (
                      <StarIcon className="h-6 w-6 text-yellow-500 fill-yellow-500 drop-shadow-[0_0_4px_rgba(234,179,8,0.5)]" />
                    ) : (
                      <StarIcon className="h-6 w-6 text-white" />
                    )}
                  </button>
                </div>
                <TagStats
                  marketStats={marketStatsData}
                  positions={positions}
                  isLoadingStats={isLoadingStats}
                  isLoadingPositions={isLoadingPositions}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-white">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {showError ? (
              <div className="text-red-500">
                Error loading data. Please try again later.
              </div>
            ) : (
              <>
                <CreatorMarkets
                  creator={decodedCreator}
                  isLoadingStats={isLoadingStats}
                  marketsSorting={sortingStates.markets}
                  setMarketsSorting={handleMarketsSortingChange}
                />
                <TagWinnersLosers
                  positions={positions}
                  isLoading={isLoadingPositions}
                  tag={decodedCreator}
                />
                <TagPositions
                  positions={positions}
                  isLoadingPositions={isLoadingPositions}
                  positionsSorting={sortingStates.positions}
                  setPositionsSorting={handlePositionsSortingChange}
                />
              </>
            )}
          </div>
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Sign in required</DialogTitle>
            <DialogDescription>
              You need to sign in to favorite creators.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" onClick={() => login()}>
              Sign In
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
