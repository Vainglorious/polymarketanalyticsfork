import React from 'react';
import { Command } from 'cmdk';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FixedSizeList as List } from 'react-window';

interface VirtualizedSelectProps {
  options: string[];
  selectedValues: string[];
  onSelect: (values: string[]) => void;
  placeholder?: string;
  className?: string;
}

const ITEM_HEIGHT = 32; // Height of each option item in pixels
const LIST_HEIGHT = 200; // Maximum height of the list

export function VirtualizedSelect({
  options,
  selectedValues,
  onSelect,
  placeholder = 'Select...',
  className
}: VirtualizedSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');

  // Filter options based on search
  const filteredOptions = React.useMemo(() => {
    if (!search) return options;
    const searchLower = search.toLowerCase();
    return options.filter((option) =>
      option.toLowerCase().includes(searchLower)
    );
  }, [options, search]);

  const toggleOption = (value: string) => {
    const newSelected = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];
    onSelect(newSelected);
  };

  const getDisplayText = () => {
    if (selectedValues.length === 0) return placeholder;
    if (selectedValues.length === 1) return selectedValues[0];
    return `${selectedValues.length} Selected`;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect([]);
  };

  // Render each option row - this is used by react-window
  const Row = React.useCallback(
    ({ index, style }: { index: number; style: React.CSSProperties }) => {
      const option = filteredOptions[index];
      const isSelected = selectedValues.includes(option);

      return (
        <Command.Item
          key={option}
          onSelect={() => toggleOption(option)}
          className="flex items-center gap-2 px-3 text-xs hover:bg-gray-100 cursor-pointer"
          style={style}
        >
          <div
            className={cn(
              'flex h-4 w-4 items-center justify-center rounded-sm border border-gray-300',
              isSelected && 'bg-[#1652f0] border-[#1652f0]'
            )}
          >
            {isSelected && <Check className="h-3 w-3 text-white" />}
          </div>
          <span className="text-black">{option}</span>
        </Command.Item>
      );
    },
    [filteredOptions, selectedValues, toggleOption]
  );

  return (
    <div className={cn('relative w-full', className)}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-2 border border-gray-200 text-xs text-black bg-white flex justify-between items-center hover:bg-gray-50 transition-colors rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedValues.length > 0 && (
            <X
              className="h-4 w-4 text-[#1652f0] hover:text-[#1652f0]/80 cursor-pointer"
              onClick={handleClear}
            />
          )}
          <ChevronsUpDown className="h-4 w-4 text-[#1652f0]" />
        </div>
      </button>

      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 shadow-lg rounded-lg">
          <Command className="rounded-lg">
            <div className="flex items-center border-b px-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${placeholder.toLowerCase()}...`}
                className="flex h-10 w-full rounded-md bg-transparent py-3 text-xs text-black outline-none placeholder:text-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <div className="relative">
              {filteredOptions.length > 0 ? (
                <List
                  height={Math.min(
                    filteredOptions.length * ITEM_HEIGHT,
                    LIST_HEIGHT
                  )}
                  itemCount={filteredOptions.length}
                  itemSize={ITEM_HEIGHT}
                  width="100%"
                  overscanCount={5}
                >
                  {Row}
                </List>
              ) : (
                <div className="py-6 text-center text-xs text-gray-500">
                  No results found.
                </div>
              )}
            </div>
          </Command>
        </div>
      )}
    </div>
  );
}
