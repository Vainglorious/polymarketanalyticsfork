import React, { useState, useEffect } from 'react';
import * as Slider from '@radix-ui/react-slider';
import { cn } from '@/lib/utils';

interface RangeFilterProps {
  min: number;
  max: number;
  currentRange: [number, number];
  onRangeChange: (range: [number, number]) => void;
  className?: string;
  title?: string;
  formatValue?: (value: number) => string;
}

const RangeFilter: React.FC<RangeFilterProps> = ({
  min,
  max,
  currentRange,
  onRangeChange,
  className,
  title = 'Range',
  formatValue = (value: number) => value.toString()
}) => {
  const [localRange, setLocalRange] = useState<[number, number]>(currentRange);

  // Update local state when props change
  useEffect(() => {
    setLocalRange(currentRange);
  }, [currentRange]);

  const handleValueChange = (newValues: number[]) => {
    const newRange: [number, number] = [newValues[0], newValues[1]];
    setLocalRange(newRange);
    onRangeChange(newRange);
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div className="mb-2">
        <div className="text-sm font-medium text-gray-700 mb-1">{title}</div>
        <div className="flex justify-between text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={formatValue(localRange[0])}
              onChange={(e) => {
                const value = e.target.value.replace(/[^-\d]/g, '');
                if (value) {
                  const numValue = parseInt(value);
                  if (numValue >= min && numValue <= localRange[1]) {
                    handleValueChange([numValue, localRange[1]]);
                  }
                }
              }}
              className="w-24 px-2 py-1 border border-gray-200 rounded text-xs focus:border-[#1652f0]/50 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={formatValue(localRange[1])}
              onChange={(e) => {
                const value = e.target.value.replace(/[^-\d]/g, '');
                if (value) {
                  const numValue = parseInt(value);
                  if (numValue >= localRange[0] && numValue <= max) {
                    handleValueChange([localRange[0], numValue]);
                  }
                }
              }}
              className="w-24 px-2 py-1 border border-gray-200 rounded text-xs focus:border-[#1652f0]/50 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <Slider.Root
        className="relative flex items-center select-none touch-none w-full h-5"
        value={[localRange[0], localRange[1]]}
        min={min}
        max={max}
        step={(max - min) / 100}
        onValueChange={handleValueChange}
        aria-label={title}
      >
        <Slider.Track className="bg-gray-200 relative grow rounded-full h-[3px]">
          <Slider.Range className="absolute bg-[#1652f0] rounded-full h-full" />
        </Slider.Track>
        <Slider.Thumb
          className="block w-5 h-5 bg-white border-2 border-[#1652f0] rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50 focus:border-[#1652f0]"
          aria-label="Min value"
        />
        <Slider.Thumb
          className="block w-5 h-5 bg-white border-2 border-[#1652f0] rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50 focus:border-[#1652f0]"
          aria-label="Max value"
        />
      </Slider.Root>
    </div>
  );
};

export default RangeFilter;
