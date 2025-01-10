import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';

interface EventTitleFilterProps {
  eventTitles: string[];
  selectedEventTitles: string[];
  onSelect: (eventTitles: string[]) => void;
}

const EventTitleFilter: React.FC<EventTitleFilterProps> = ({
  eventTitles,
  selectedEventTitles,
  onSelect
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredEventTitles = eventTitles.filter((title) =>
    title?.toLowerCase().includes(query.toLowerCase())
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

  const handleSelect = (title: string) => {
    let newSelection: string[];
    if (selectedEventTitles.includes(title)) {
      newSelection = selectedEventTitles.filter((t) => t !== title);
    } else {
      newSelection = [...selectedEventTitles, title];
    }
    onSelect(newSelection);
  };

  const isSelected = (title: string) => {
    return selectedEventTitles.includes(title);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent dropdown from opening
    onSelect([]);
  };

  return (
    <div className="relative w-full">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-200 text-sm text-gray-900 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors"
      >
        <span className="truncate">
          {selectedEventTitles.length === 0
            ? 'Select Events'
            : selectedEventTitles.length === 1
              ? selectedEventTitles[0]
              : `${selectedEventTitles.length} Events Selected`}
        </span>
        <div className="flex items-center gap-2">
          {selectedEventTitles.length > 0 && (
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
            placeholder="Search events..."
            className="w-full p-2 border-b border-gray-200 text-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#1652f0]"
          />
          {filteredEventTitles.map((title, index) => (
            <div
              key={index}
              className="p-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-900 flex justify-between items-center"
              onClick={() => handleSelect(title)}
            >
              <span>{title}</span>
              {isSelected(title) && (
                <Check className="h-4 w-4 text-[#1652f0]" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EventTitleFilter;
