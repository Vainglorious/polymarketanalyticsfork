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
        className="w-full p-2 bg-card/50 border border-border rounded-xl text-sm text-foreground flex justify-between items-center hover:border-primary/50 transition-colors"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedCreator && (
            <X
              className="h-4 w-4 text-primary hover:text-primary/80 cursor-pointer"
              onClick={handleClear}
            />
          )}
          <ChevronsUpDown className="h-4 w-4 text-primary" />
        </div>
      </button>
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-popover border border-border/5 rounded-xl shadow-lg max-h-60 overflow-y-auto"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${label.toLowerCase()}s...`}
            className="w-full p-2 border-b border-border/5 text-sm text-foreground bg-popover placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {filteredCreators.map((creator, index) => (
            <div
              key={index}
              className="p-2 hover:bg-muted cursor-pointer text-sm text-foreground flex justify-between items-center"
              onClick={() => {
                onSelect(creator === 'All' ? null : creator);
                setShowDropdown(false);
              }}
            >
              <span>{creator}</span>
              {creator === (selectedCreator || 'All') && (
                <Check className="h-4 w-4 text-primary" />
              )}
            </div>
          ))}
          {filteredCreators.length === 0 && (
            <div className="p-2 text-sm text-muted-foreground">
              No matching {label.toLowerCase()}s
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CreatorFilter;
