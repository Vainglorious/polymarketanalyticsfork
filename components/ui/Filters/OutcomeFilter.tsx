import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';

interface OutcomeFilterProps {
  outcomes: string[];
  selectedOutcomes: string[];
  onSelect: (outcomes: string[]) => void;
  className?: string;
}

const OutcomeFilter: React.FC<OutcomeFilterProps> = ({
  outcomes,
  selectedOutcomes,
  onSelect,
  className
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery('');
  }, [outcomes]);

  const filteredOutcomes = outcomes.filter((outcome) =>
    outcome.toLowerCase().includes(query.toLowerCase())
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

  const handleSelect = (outcome: string) => {
    let newSelection: string[];
    if (selectedOutcomes.includes(outcome)) {
      newSelection = selectedOutcomes.filter((o) => o !== outcome);
    } else {
      newSelection = [...selectedOutcomes, outcome];
    }
    onSelect(newSelection);
  };

  const getDisplayText = () => {
    if (selectedOutcomes.length === 0) return 'All Outcomes';
    if (selectedOutcomes.length === 1) return selectedOutcomes[0];
    return `${selectedOutcomes.length} Outcomes Selected`;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect([]);
  };

  return (
    <div className={`relative w-full ${className}`}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-200 text-sm text-gray-900 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedOutcomes.length > 0 && (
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
            placeholder="Search outcomes..."
            className="w-full p-2 border-b border-gray-200 text-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#1652f0]"
          />
          {filteredOutcomes.map((outcome, index) => (
            <div
              key={index}
              className="p-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-900 flex justify-between items-center"
              onClick={() => handleSelect(outcome)}
            >
              <span>{outcome}</span>
              {selectedOutcomes.includes(outcome) && (
                <Check className="h-4 w-4 text-[#1652f0]" />
              )}
            </div>
          ))}
          {filteredOutcomes.length === 0 && (
            <div className="p-2 text-sm text-gray-500">
              No matching outcomes
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OutcomeFilter;
