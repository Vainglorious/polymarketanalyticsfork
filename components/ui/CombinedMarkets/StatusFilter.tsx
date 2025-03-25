'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatusFilterProps {
  selectedStatuses: string[];
  onSelect: (statuses: string[]) => void;
  availableStatuses?: string[];
  className?: string;
}

// Default statuses if none are provided
const DEFAULT_STATUSES = [
  'open',
  'closed',
  'resolved',
  'Active',
  'Inactive',
  'Expired'
];

const StatusFilter: React.FC<StatusFilterProps> = ({
  selectedStatuses,
  onSelect,
  availableStatuses = DEFAULT_STATUSES,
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

  const handleSelect = (status: string) => {
    let newSelection: string[];
    if (selectedStatuses.includes(status)) {
      newSelection = selectedStatuses.filter((s) => s !== status);
    } else {
      newSelection = [...selectedStatuses, status];
    }
    onSelect(newSelection);
  };

  const getDisplayText = () => {
    if (selectedStatuses.length === 0) return 'All Statuses';
    if (selectedStatuses.length === 1) return selectedStatuses[0];
    return `${selectedStatuses.length} Statuses Selected`;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect([]);
  };

  return (
    <div className={cn('relative w-full', className)}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-200 text-sm text-gray-900 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedStatuses.length > 0 && (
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
          {availableStatuses.map((status, index) => (
            <div
              key={index}
              className="p-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-900 flex justify-between items-center"
              onClick={() => handleSelect(status)}
            >
              <span>{status}</span>
              {selectedStatuses.includes(status) && (
                <Check className="h-4 w-4 text-[#1652f0]" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StatusFilter;
