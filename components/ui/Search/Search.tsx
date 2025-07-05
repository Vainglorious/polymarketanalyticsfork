'use client';

import React, { useState, useRef } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SearchProps {
  onSearch?: () => void;
}

export function Search({ onSearch }: SearchProps) {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    submitSearch();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitSearch();
    }
  };

  const submitSearch = () => {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length >= 2) {
      setIsLoading(true);
      router.push(`/search?q=${encodeURIComponent(trimmedQuery)}`);
      setQuery('');
      if (onSearch) {
        onSearch();
      }
    }
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    // Ensure the input is properly focused on mobile
    e.target.focus();
  };

  const handleInputTouch = (e: React.TouchEvent<HTMLInputElement>) => {
    // Prevent default to avoid delays and ensure immediate focus
    e.stopPropagation();
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleButtonTouch = (e: React.TouchEvent<HTMLButtonElement>) => {
    e.preventDefault();
    submitSearch();
  };

  return (
    <div className="relative w-full">
      <form onSubmit={handleSearch} className="relative">
        <div className="relative w-full flex items-center">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={handleInputFocus}
            onTouchStart={handleInputTouch}
            placeholder="Search markets, traders, etc..."
            className="w-full pl-4 pr-12 py-2 text-sm bg-white/90 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-300 focus:border-transparent text-gray-900 placeholder-gray-500 shadow-inner backdrop-blur-sm touch-manipulation"
            aria-label="Search markets, traders, etc..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
          />
          <button
            type="submit"
            onTouchStart={
              query.trim().length >= 2 ? handleButtonTouch : undefined
            }
            className={`absolute right-0 inset-y-0 px-3 flex items-center justify-center touch-manipulation pointer-events-auto ${
              query.trim().length < 2
                ? 'opacity-50 cursor-not-allowed'
                : 'cursor-pointer'
            }`}
            disabled={query.trim().length < 2}
            aria-label="Submit search"
          >
            <SearchIcon
              className={`h-5 w-5 ${query.trim().length < 2 ? 'text-gray-500' : 'text-green-300'}`}
            />
          </button>
        </div>
      </form>
    </div>
  );
}
