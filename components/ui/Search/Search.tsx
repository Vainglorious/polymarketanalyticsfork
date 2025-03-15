'use client';

import React, { useState, useRef } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function Search() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setQuery('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (query.trim().length >= 2) {
        router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        setQuery('');
      }
    }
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
            placeholder="Search markets, traders, tags, and creators"
            className="w-full pl-4 pr-10 py-3 text-sm bg-white/90 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 placeholder-gray-500 shadow-inner backdrop-blur-sm"
            aria-label="Search markets, traders, tags, and creators"
          />
          <button
            type="submit"
            className={`absolute right-0 inset-y-0 px-3 flex items-center justify-center ${
              query.trim().length < 2
                ? 'opacity-50 cursor-not-allowed'
                : 'cursor-pointer'
            }`}
            disabled={query.trim().length < 2}
            aria-label="Submit search"
          >
            <SearchIcon
              className={`h-5 w-5 ${query.trim().length < 2 ? 'text-gray-400' : 'text-green-600'}`}
            />
          </button>
        </div>
      </form>
    </div>
  );
}
