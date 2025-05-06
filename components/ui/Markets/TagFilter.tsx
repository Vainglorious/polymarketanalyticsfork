'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TagFilterProps {
  tags: string[];
  selectedTags: string[];
  onSelect: (tags: string[]) => void;
  className?: string;
}

const TagFilter: React.FC<TagFilterProps> = ({
  tags,
  selectedTags,
  onSelect,
  className
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery('');
  }, [tags]);

  const filteredTags = tags.filter((tag) =>
    tag.toLowerCase().includes(query.toLowerCase())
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

  const handleSelect = (tag: string) => {
    let newSelection: string[];
    if (selectedTags.includes(tag)) {
      newSelection = selectedTags.filter((t) => t !== tag);
    } else {
      newSelection = [...selectedTags, tag];
    }
    onSelect(newSelection);
  };

  const getDisplayText = () => {
    if (selectedTags.length === 0) return 'All Tags';
    if (selectedTags.length === 1) return selectedTags[0];
    return `${selectedTags.length} Tags Selected`;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect([]);
  };

  return (
    <div className={cn('relative w-full', className)}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-200 text-sm text-gray-900 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors rounded-lg focus:border-[#1652f0]/50 focus:ring-[#1652f0]/50 focus:outline-none"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedTags.length > 0 && (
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
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 shadow-lg rounded-lg overflow-hidden"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tags..."
            className="w-full p-2 border-b border-gray-200 text-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#1652f0]"
          />
          <div className="max-h-60 overflow-y-auto">
            {filteredTags.map((tag, index) => (
              <div
                key={index}
                className="p-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-900 flex justify-between items-center"
                onClick={() => handleSelect(tag)}
              >
                <span>{tag}</span>
                {selectedTags.includes(tag) && (
                  <Check className="h-4 w-4 text-[#1652f0]" />
                )}
              </div>
            ))}
            {filteredTags.length === 0 && (
              <div className="p-2 text-sm text-gray-500">No matching tags</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TagFilter;
