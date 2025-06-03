import React, { useState, useEffect } from 'react';
import * as Slider from '@radix-ui/react-slider';

interface ChangeRangeFilterProps {
  minChange: number;
  maxChange: number;
  currentRange: [number, number];
  onRangeChange: (range: [number, number]) => void;
  className?: string;
}

const ChangeRangeFilter: React.FC<ChangeRangeFilterProps> = ({
  minChange,
  maxChange,
  currentRange,
  onRangeChange,
  className
}) => {
  const [localRange, setLocalRange] = useState<[number, number]>(currentRange);

  // Update local state when props change
  useEffect(() => {
    setLocalRange(currentRange);
  }, [currentRange]);

  // Format change for display
  const formatChange = (change: number, isMax = false) => {
    // If this is the max value and it's at 500%, show it as 500%+
    if (isMax && change >= 500) {
      return '+500%+';
    }
    return `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
  };

  const handleValueChange = (newValues: number[]) => {
    const newRange: [number, number] = [newValues[0], newValues[1]];
    setLocalRange(newRange);
    onRangeChange(newRange);
  };

  return (
    <div className={`w-full ${className}`}>
      <div className="mb-2">
        <div className="text-sm font-medium text-gray-700 mb-1">
          24h Change Range
        </div>
        <div className="flex justify-between text-xs">
          <span
            className={
              localRange[0] > 0
                ? 'text-green-600'
                : localRange[0] < 0
                  ? 'text-red-600'
                  : 'text-gray-500'
            }
          >
            {formatChange(localRange[0])}
          </span>
          <span
            className={
              localRange[1] > 0
                ? 'text-green-600'
                : localRange[1] < 0
                  ? 'text-red-600'
                  : 'text-gray-500'
            }
          >
            {formatChange(localRange[1], true)}
          </span>
        </div>
      </div>

      <Slider.Root
        className="relative flex items-center select-none touch-none w-full h-5"
        value={[localRange[0], localRange[1]]}
        min={minChange}
        max={maxChange}
        step={(maxChange - minChange) / 100}
        onValueChange={handleValueChange}
        aria-label="Change Range"
      >
        <Slider.Track className="bg-gray-200 relative grow rounded-full h-[3px]">
          <Slider.Range className="absolute bg-[#191919] rounded-full h-full" />
        </Slider.Track>
        <Slider.Thumb
          className="block w-5 h-5 bg-white border-2 border-[#191919] rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#191919]/50 focus:border-[#191919]"
          aria-label="Min change"
        />
        <Slider.Thumb
          className="block w-5 h-5 bg-white border-2 border-[#191919] rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#191919]/50 focus:border-[#191919]"
          aria-label="Max change"
        />
      </Slider.Root>
    </div>
  );
};

export default ChangeRangeFilter;
