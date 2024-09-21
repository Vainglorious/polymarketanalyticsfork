import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown } from 'lucide-react';

interface EventTitleFilterProps {
  eventTitles: string[];
  selectedEventTitle: string | null;
  onSelect: (eventTitle: string | null) => void;
}

const EventTitleFilter: React.FC<EventTitleFilterProps> = ({
  eventTitles,
  selectedEventTitle,
  onSelect
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredEventTitles = [
    'All',
    ...eventTitles.filter((title) =>
      title?.toLowerCase().includes(query.toLowerCase())
    )
  ];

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

  return (
    <div className="relative w-full">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-300 rounded text-sm text-black flex justify-between items-center"
      >
        {selectedEventTitle || 'All Events'}
        <ChevronsUpDown className="h-4 w-4 opacity-50" />
      </button>
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded shadow-lg max-h-60 overflow-y-auto"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events..."
            className="w-full p-2 border-b border-gray-300 text-sm text-black"
          />
          {filteredEventTitles.map((title, index) => (
            <div
              key={index}
              className="p-2 hover:bg-gray-100 cursor-pointer text-sm text-black"
              onClick={() => {
                onSelect(title === 'All' ? null : title);
                setShowDropdown(false);
              }}
            >
              {title}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EventTitleFilter;
