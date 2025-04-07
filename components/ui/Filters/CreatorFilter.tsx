import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';

interface CreatorFilterProps {
  creators: string[];
  selectedCreators: string[];
  onSelect: (creators: string[]) => void;
  label?: string;
  className?: string;
}

const CreatorFilter: React.FC<CreatorFilterProps> = ({
  creators,
  selectedCreators,
  onSelect,
  label = 'Creator',
  className = ''
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery('');
  }, [creators]);

  const filteredCreators = creators.filter((creator) =>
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
    onSelect([]);
  };

  const toggleCreator = (creator: string) => {
    const newSelection = selectedCreators.includes(creator)
      ? selectedCreators.filter((c) => c !== creator)
      : [...selectedCreators, creator];
    onSelect(newSelection);
  };

  const getDisplayText = () => {
    if (selectedCreators.length === 0) return `All ${label}s`;
    if (selectedCreators.length === 1) return selectedCreators[0];
    return `${selectedCreators.length} ${label}s Selected`;
  };

  return (
    <div className={`relative w-full ${className}`}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-200 text-sm text-gray-900 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedCreators.length > 0 && (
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
          className="absolute z-10 w-full mt-1 bg-white border border-gray-200 shadow-lg max-h-60 overflow-y-auto rounded-lg"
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
              onClick={() => toggleCreator(creator)}
            >
              <span>{creator}</span>
              {selectedCreators.includes(creator) && (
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
