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
  enddate: string;
  closed: boolean;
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
          `/api/${searchType.toLowerCase()}-search`,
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
            className="h-full px-3 bg-white border border-gray-200 border-r-0 text-[#1652f0] hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1652f0] flex items-center gap-1 peer-focus:border-[#1652f0] rounded-l-lg"
          >
            <SearchIcon className="h-5 w-5" />
            <ChevronDown className="h-4 w-4" />
          </button>
          {isTypeMenuOpen && (
            <div className="absolute left-0 mt-1 w-32 bg-white shadow-lg border border-gray-200 z-20">
              <ul className="py-1">
                <li
                  className={`px-4 py-2 text-gray-700 cursor-pointer hover:bg-gray-50 ${
                    searchType === 'Markets' ? 'bg-gray-100' : ''
                  }`}
                  onClick={() => toggleSearchType('Markets')}
                >
                  Markets
                </li>
                <li
                  className={`px-4 py-2 text-gray-700 cursor-pointer hover:bg-gray-50 ${
                    searchType === 'Traders' ? 'bg-gray-100' : ''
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
          className="peer w-full px-4 py-2 text-sm text-base bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#1652f0] focus:border-[#1652f0] text-gray-900 placeholder-gray-500 rounded-r-lg"
        />
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200">
          <ul className="py-1 max-h-[300px] overflow-auto">
            {results.map((item) => (
              <li
                key={'trader_id' in item ? item.trader_id : item.event_id}
                onClick={() => handleSelect(item)}
                className="px-4 py-2.5 hover:bg-gray-50 cursor-pointer text-base text-gray-900 text-sm"
              >
                {'trader_name' in item ? (
                  item.trader_name
                ) : (
                  <div className="flex flex-col gap-1">
                    <span className="break-words">{item.event_title}</span>
                    {'enddate' in item && (
                      <span
                        className={`text-xs whitespace-nowrap px-2 py-0.5 rounded-full w-fit ${
                          item.closed
                            ? 'bg-red-50 text-red-700'
                            : 'bg-green-50 text-green-700'
                        }`}
                      >
                        Ends: {new Date(item.enddate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
