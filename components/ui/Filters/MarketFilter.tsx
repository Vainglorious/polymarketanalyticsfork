import React from 'react';
import { VirtualizedSelect } from './VirtualizedSelect';

interface MarketFilterProps {
  markets: string[];
  selectedMarkets: string[];
  onSelect: (markets: string[]) => void;
  className?: string;
}

export default function MarketFilter({
  markets,
  selectedMarkets,
  onSelect,
  className
}: MarketFilterProps) {
  return (
    <VirtualizedSelect
      options={markets}
      selectedValues={selectedMarkets}
      onSelect={onSelect}
      placeholder="Search markets..."
      className={className}
    />
  );
}
