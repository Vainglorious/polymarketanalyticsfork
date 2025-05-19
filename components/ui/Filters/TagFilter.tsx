import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TagFilterProps {
  tags: string[];
  selectedTags: string[];
  onSelect: (tags: string[]) => void;
  className?: string;
  singleSelect?: boolean;
}

const TagFilter: React.FC<TagFilterProps> = ({
  tags,
  selectedTags,
  onSelect,
  className,
  singleSelect = false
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
    if (singleSelect) {
      // For single-select mode
      if (selectedTags.includes(tag)) {
        onSelect([]);
      } else {
        onSelect([tag]);
      }
      setShowDropdown(false);
    } else {
      // For multi-select mode
      let newSelection: string[];
      if (selectedTags.includes(tag)) {
        newSelection = selectedTags.filter((t) => t !== tag);
      } else {
        newSelection = [...selectedTags, tag];
      }
      onSelect(newSelection);
    }
  };

  const getDisplayText = () => {
    if (selectedTags.length === 0) return 'All Categories';
    if (selectedTags.length === 1) return selectedTags[0];
    return `${selectedTags.length} Categories Selected`;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect([]);
  };

  return (
    <div className={cn('relative w-full', className)}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-200 text-xs text-black bg-white flex justify-between items-center hover:bg-gray-50 transition-colors rounded-lg"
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
            placeholder="Search categories..."
            className="w-full p-2 border-b border-gray-200 text-xs text-black bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#1652f0]"
          />
          <div className="max-h-60 overflow-y-auto">
            {filteredTags.map((tag, index) => (
              <div
                key={index}
                className="p-2 hover:bg-gray-50 cursor-pointer text-xs text-black flex justify-between items-center"
                onClick={() => handleSelect(tag)}
              >
                <span>{tag}</span>
                {selectedTags.includes(tag) && (
                  <Check className="h-4 w-4 text-[#1652f0]" />
                )}
              </div>
            ))}
            {filteredTags.length === 0 && (
              <div className="p-2 text-xs text-gray-500">
                No matching categories
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TagFilter;
