import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown } from 'lucide-react';

interface TraderFilterProps {
  traders: string[];
  selectedTrader: string | null;
  onSelect: (trader: string | null) => void;
}

const TraderFilter: React.FC<TraderFilterProps> = ({
  traders,
  selectedTrader,
  onSelect
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  console.log('TraderFilter received traders:', traders);

  const filteredTraders = ['All', ...(traders || [])].filter((trader) =>
    trader.toLowerCase().includes(query.toLowerCase())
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

  return (
    <div className="relative w-full">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-200 text-sm text-gray-900 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors"
      >
        <span className="truncate">{selectedTrader || 'All Traders'}</span>
        <ChevronsUpDown className="h-4 w-4 text-[#1652f0]" />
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
            placeholder="Search traders..."
            className="w-full p-2 border-b border-gray-200 text-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#1652f0]"
          />
          {filteredTraders.length > 0 ? (
            filteredTraders.map((trader, index) => (
              <div
                key={index}
                className="p-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-900"
                onClick={() => {
                  onSelect(trader === 'All' ? null : trader);
                  setShowDropdown(false);
                }}
              >
                {trader}
              </div>
            ))
          ) : (
            <div className="p-2 text-sm text-gray-500">No traders found</div>
          )}
        </div>
      )}
    </div>
  );
};

export default TraderFilter;
