import React from 'react';
import { VirtualizedSelect } from './VirtualizedSelect';

interface EventFilterProps {
  events: string[];
  selectedEvents: string[];
  onSelect: (events: string[]) => void;
  className?: string;
}

export default function EventFilter({
  events,
  selectedEvents,
  onSelect,
  className
}: EventFilterProps) {
  return (
    <VirtualizedSelect
      options={events}
      selectedValues={selectedEvents}
      onSelect={onSelect}
      placeholder="Search events..."
      className={className}
    />
  );
}
