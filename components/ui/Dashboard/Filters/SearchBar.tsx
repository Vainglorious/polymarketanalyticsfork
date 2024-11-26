import React, { useState, useEffect, useRef } from 'react';
import { Loader2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SearchBarProps {
  onSearch: (query: string) => void;
  onSelect: (traderName: string, traderId: string) => void;
  isLoading: boolean;
  traders: Array<{ trader_name: string; trader_id: string }>;
  isSubscribed: boolean;
  selectedTraderName: string;
  isHomePage: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  onSelect,
  isLoading,
  traders,
  isSubscribed,
  selectedTraderName,
  isHomePage
}) => {
  const [query, setQuery] = useState(selectedTraderName || '');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (selectedTraderName) {
      setQuery(selectedTraderName);
    }
  }, [selectedTraderName]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    if (isSubscribed) {
      onSearch(value);
      setShowDropdown(true);
    }
  };

  const handleTraderSelect = (traderName: string, traderId: string) => {
    if (isSubscribed) {
      onSelect(traderName, traderId);
      setQuery(traderName);
      setShowDropdown(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setShowDropdown(false);
    if (isSubscribed) {
      onSearch('');
      onSelect('', '');
    }
  };

  return (
    <div className="relative w-full">
      <input
        type="text"
        value={query}
        onChange={handleInputChange}
        placeholder={
          isSubscribed ? 'Search...' : 'Type to search (subscribe to select)'
        }
        className="w-full p-2 border border-gray-300 rounded text-sm text-black pr-16"
        disabled={!isSubscribed}
      />
      <div className="absolute right-2 top-2 flex items-center space-x-1">
        {query && (
          <button
            onClick={handleClear}
            className="p-1 hover:bg-gray-100 rounded-full"
            type="button"
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>
        )}
        {isLoading && (
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
        )}
      </div>
      {showDropdown && traders.length > 0 && isSubscribed && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded shadow-lg max-h-60 overflow-y-auto"
        >
          {traders.map((trader, index) => (
            <div
              key={index}
              className="p-2 hover:bg-gray-100 cursor-pointer text-sm text-black"
              onClick={() =>
                handleTraderSelect(trader.trader_name, trader.trader_id)
              }
            >
              {trader.trader_name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
