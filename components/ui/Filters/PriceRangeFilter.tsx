import React, { useState, useEffect } from 'react';
import * as Slider from '@radix-ui/react-slider';
import { cn } from '@/lib/utils';

interface PriceRangeFilterProps {
  minPrice: number;
  maxPrice: number;
  currentRange: [number, number];
  onRangeChange: (range: [number, number]) => void;
  className?: string;
}

const PriceRangeFilter: React.FC<PriceRangeFilterProps> = ({
  minPrice,
  maxPrice,
  currentRange,
  onRangeChange,
  className
}) => {
  const [localRange, setLocalRange] = useState<[number, number]>(currentRange);

  // Update local state when props change
  useEffect(() => {
    setLocalRange(currentRange);
  }, [currentRange]);

  // Format price for display
  const formatPrice = (price: number) => {
    return price < 100
      ? `${price.toFixed(1)}¢`
      : `$${(price / 100).toFixed(2)}`;
  };

  const handleValueChange = (newValues: number[]) => {
    const newRange: [number, number] = [newValues[0], newValues[1]];
    setLocalRange(newRange);
    onRangeChange(newRange);
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div className="mb-2">
        <div className="text-sm font-medium text-gray-700 mb-1">
          Price Range
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>{formatPrice(localRange[0])}</span>
          <span>{formatPrice(localRange[1])}</span>
        </div>
      </div>

      <Slider.Root
        className="relative flex items-center select-none touch-none w-full h-5"
        value={[localRange[0], localRange[1]]}
        min={minPrice}
        max={maxPrice}
        step={(maxPrice - minPrice) / 100}
        onValueChange={handleValueChange}
        aria-label="Price Range"
      >
        <Slider.Track className="bg-gray-200 relative grow rounded-full h-[3px]">
          <Slider.Range className="absolute bg-[#1652f0] rounded-full h-full" />
        </Slider.Track>
        <Slider.Thumb
          className="block w-5 h-5 bg-white border-2 border-[#1652f0] rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50 focus:border-[#1652f0]"
          aria-label="Min price"
        />
        <Slider.Thumb
          className="block w-5 h-5 bg-white border-2 border-[#1652f0] rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1652f0]/50 focus:border-[#1652f0]"
          aria-label="Max price"
        />
      </Slider.Root>
    </div>
  );
};

export default PriceRangeFilter;
