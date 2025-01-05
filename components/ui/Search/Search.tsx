'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search as SearchIcon, ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Trader {
  trader_id: string;
  trader_name: string;
}

interface Market {
  event_id: string;
  event_title: string;
  event_slug: string;
}

type SearchType = 'Traders' | 'Markets';

export function Search() {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState<SearchType>('Markets');
  const [results, setResults] = useState<(Trader | Market)[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isTypeMenuOpen, setIsTypeMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsTypeMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const performSearch = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/search-${searchType.toLowerCase()}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query })
          }
        );
        const { data } = await response.json();
        setResults(data);
        setIsOpen(true);
      } catch (error) {
        console.error('Error searching:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimeout = setTimeout(performSearch, 300);
    return () => clearTimeout(debounceTimeout);
  }, [query, searchType]);

  const handleSelect = (item: Trader | Market) => {
    setIsOpen(false);
    setQuery('');
    if ('trader_id' in item) {
      router.push(`/traders/${item.trader_id}`);
    } else {
      router.push(`/markets/${item.event_id}`);
    }
  };

  const toggleSearchType = (type: SearchType) => {
    if (type !== searchType) {
      setSearchType(type);
      setQuery('');
      setResults([]);
      setIsOpen(false);
    }
    setIsTypeMenuOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full sm:w-[400px]">
      <div className="relative flex">
        <div ref={menuRef} className="relative">
          <button
            onClick={() => setIsTypeMenuOpen(!isTypeMenuOpen)}
            className="h-full px-3 bg-black border-2 border-r-0 border-black text-orange-400 hover:bg-black/90 focus:outline-none focus:ring-2 focus:ring-black flex items-center gap-1"
          >
            <SearchIcon className="h-5 w-5" />
            <ChevronDown className="h-4 w-4" />
          </button>
          {isTypeMenuOpen && (
            <div className="absolute left-0 mt-1 w-32 bg-orange-400 rounded-lg shadow-lg border-2 border-black z-20">
              <ul className="py-1">
                <li
                  className={`px-4 py-2 text-black cursor-pointer hover:bg-orange-500 ${
                    searchType === 'Markets' ? 'bg-orange-500' : ''
                  }`}
                  onClick={() => toggleSearchType('Markets')}
                >
                  Markets
                </li>
                <li
                  className={`px-4 py-2 text-black cursor-pointer hover:bg-orange-500 ${
                    searchType === 'Traders' ? 'bg-orange-500' : ''
                  }`}
                  onClick={() => toggleSearchType('Traders')}
                >
                  Traders
                </li>
              </ul>
            </div>
          )}
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${searchType}...`}
          className="w-full px-4 py-2 text-base bg-orange-400 border border-black focus:outline-none focus:ring-1 focus:ring-black text-black placeholder-black/70"
        />
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-orange-400 rounded-lg shadow-lg border-2 border-black">
          <ul className="py-1 max-h-[300px] overflow-auto">
            {results.map((item) => (
              <li
                key={'trader_id' in item ? item.trader_id : item.event_id}
                onClick={() => handleSelect(item)}
                className="px-4 py-2.5 hover:bg-orange-500 cursor-pointer text-base text-black truncate"
              >
                {'trader_name' in item ? item.trader_name : item.event_title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
