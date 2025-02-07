import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';

interface CreatorFilterProps {
  creators: string[];
  selectedCreator: string | null;
  onSelect: (creator: string | null) => void;
  label?: string;
}

const CreatorFilter: React.FC<CreatorFilterProps> = ({
  creators,
  selectedCreator,
  onSelect,
  label = 'Creator'
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredCreators = ['All', ...creators].filter((creator) =>
    creator.toLowerCase().includes(query.toLowerCase())
  );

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

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(null);
  };

  const getDisplayText = () => {
    if (!selectedCreator) return `All ${label}s`;
    return selectedCreator;
  };

  return (
    <div className="relative w-full">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-200 text-sm text-gray-900 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedCreator && (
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
          className="absolute z-10 w-full mt-1 bg-white border border-gray-200 shadow-lg max-h-60 overflow-y-auto"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${label.toLowerCase()}s...`}
            className="w-full p-2 border-b border-gray-200 text-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#1652f0]"
          />
          {filteredCreators.map((creator, index) => (
            <div
              key={index}
              className="p-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-900 flex justify-between items-center"
              onClick={() => {
                onSelect(creator === 'All' ? null : creator);
                setShowDropdown(false);
              }}
            >
              <span>{creator}</span>
              {creator === (selectedCreator || 'All') && (
                <Check className="h-4 w-4 text-[#1652f0]" />
              )}
            </div>
          ))}
          {filteredCreators.length === 0 && (
            <div className="p-2 text-sm text-gray-500">
              No matching {label.toLowerCase()}s
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CreatorFilter;
