'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SourceFilterProps {
  sources: string[];
  selectedSources: string[];
  onSelect: (sources: string[]) => void;
  className?: string;
}

const SourceFilter: React.FC<SourceFilterProps> = ({
  sources,
  selectedSources,
  onSelect,
  className
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelect = (source: string) => {
    let newSelection: string[];
    if (selectedSources.includes(source)) {
      newSelection = selectedSources.filter((s) => s !== source);
    } else {
      newSelection = [...selectedSources, source];
    }
    onSelect(newSelection);
  };

  const getDisplayText = () => {
    if (selectedSources.length === 0) return 'All Sources';
    if (selectedSources.length === 1)
      return formatSourceName(selectedSources[0]);
    return `${selectedSources.length} Sources Selected`;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect([]);
  };

  // Function to format source names to camelcase
  const formatSourceName = (source: string) => {
    if (!source) return '';
    return source.charAt(0).toUpperCase() + source.slice(1).toLowerCase();
  };

  return (
    <div className={cn('relative w-full', className)}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-200 text-sm text-gray-900 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedSources.length > 0 && (
            <X
              className="h-4 w-4 text-[#1652f0] hover:text-[#1652f0]/80 cursor-pointer"
              onClick={handleClear}
            />
          )}
          <ChevronsUpDown className="h-4 w-4 text-[#1652f0]" />
        </div>
      </button>

      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-white border border-gray-200 shadow-lg rounded-lg"
        >
          {sources.map((source, index) => (
            <div
              key={index}
              className="p-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-900 flex justify-between items-center"
              onClick={() => handleSelect(source)}
            >
              <span>{formatSourceName(source)}</span>
              {selectedSources.includes(source) && (
                <Check className="h-4 w-4 text-[#1652f0]" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SourceFilter;
