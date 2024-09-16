import React, { useState } from 'react';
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
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = uniqueItems.filter((item) =>
    item.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Select
      onValueChange={onChange}
      value={value}
      // disabled={disabled || !isSubscribed}
    >
      <SelectTrigger className="bg-white text-black">
        <SelectValue
          placeholder={
            isSubscribed ? placeholder : 'Subscribe to select trader'
          }
          className="text-black"
        />
      </SelectTrigger>
      <SelectContent className="bg-white text-black">
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full p-2 mb-2 border border-gray-300 rounded"
        />
        {filteredItems.sort().map((item, index) => (
          <SelectItem key={index} value={item}>
            {item}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default FilterSelect;
