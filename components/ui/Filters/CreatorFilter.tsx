import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/Select';

interface CreatorFilterProps {
  creators: string[];
  selectedCreator: string | null;
  onSelect: (creator: string | null) => void;
}

export default function CreatorFilter({
  creators,
  selectedCreator,
  onSelect
}: CreatorFilterProps) {
  return (
    <Select
      value={selectedCreator || 'all'}
      onValueChange={(value) => onSelect(value === 'all' ? null : value)}
    >
      <SelectTrigger className="w-full bg-black border-orange-900/60 text-white">
        <SelectValue placeholder="Filter by Creator" />
      </SelectTrigger>
      <SelectContent className="bg-black border-orange-500">
        <SelectItem value="all" className="text-white hover:bg-neutral-900">
          All Creators
        </SelectItem>
        {creators.map((creator) => (
          <SelectItem
            key={creator}
            value={creator}
            className="text-white hover:bg-neutral-900"
          >
            {creator}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
