import React from 'react';
import { VirtualizedSelect } from './VirtualizedSelect';

interface OutcomeFilterProps {
  outcomes: string[];
  selectedOutcomes: string[];
  onSelect: (outcomes: string[]) => void;
  className?: string;
}

export default function OutcomeFilter({
  outcomes,
  selectedOutcomes,
  onSelect,
  className
}: OutcomeFilterProps) {
  return (
    <VirtualizedSelect
      options={outcomes}
      selectedValues={selectedOutcomes}
      onSelect={onSelect}
      placeholder="Search outcomes..."
      className={className}
    />
  );
}
