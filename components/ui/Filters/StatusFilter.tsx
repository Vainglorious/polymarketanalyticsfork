import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';

interface StatusFilterProps {
  selectedStatuses: string[];
  onSelect: (statuses: string[]) => void;
}

const STATUSES = ['Active', 'Closed'];

const StatusFilter: React.FC<StatusFilterProps> = ({
  selectedStatuses,
  onSelect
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
    <div className="relative w-full bg-white">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-orange-900/60 text-sm text-white bg-black flex justify-between items-center hover:bg-orange-950 transition-colors"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedStatuses.length > 0 && (
            <X
              className="h-4 w-4 text-orange-500 hover:text-orange-400 cursor-pointer"
              onClick={handleClear}
            />
          )}
          <ChevronsUpDown className="h-4 w-4 text-orange-500" />
        </div>
      </button>
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-black border border-orange-500 shadow-lg"
        >
          {STATUSES.map((status, index) => (
            <div
              key={index}
              className="p-2 hover:bg-orange-950 cursor-pointer text-sm text-white flex justify-between items-center"
              onClick={() => handleSelect(status)}
            >
              <span>{status}</span>
              {selectedStatuses.includes(status) && (
                <Check className="h-4 w-4 text-orange-500" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StatusFilter;
