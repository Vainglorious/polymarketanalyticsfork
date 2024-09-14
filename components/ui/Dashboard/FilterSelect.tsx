import React from 'react';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue
} from './select';
import type { Item } from './Dashboard';

interface FilterSelectProps {
  items: Item[];
  uniqueItems: string[];
  placeholder: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  value: string;
  isSubscribed: boolean;
}

const FilterSelect: React.FC<FilterSelectProps> = ({
  items,
  uniqueItems,
  placeholder,
  onChange,
  disabled,
  value,
  isSubscribed
}) => (
  <Select
    onValueChange={onChange}
    disabled={disabled || !isSubscribed}
    value={value}
  >
    <SelectTrigger className="bg-white text-black">
      <SelectValue
        placeholder={isSubscribed ? placeholder : 'Subscribe to select trader'}
        className="text-black"
      />
    </SelectTrigger>
    <SelectContent className="bg-white text-black">
      {uniqueItems.sort().map((item, index) => (
        <SelectItem key={index} value={item}>
          {item}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export default FilterSelect;
