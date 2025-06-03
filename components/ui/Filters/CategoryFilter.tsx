import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';

interface CategoryFilterProps {
  categories: string[];
  selectedCategories: string[];
  onSelect: (categories: string[]) => void;
  className?: string;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategories,
  onSelect,
  className
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery('');
  }, [categories]);

  const filteredCategories = categories.filter((category) =>
    category.toLowerCase().includes(query.toLowerCase())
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

  const handleSelect = (category: string) => {
    let newSelection: string[];
    if (selectedCategories.includes(category)) {
      newSelection = selectedCategories.filter((c) => c !== category);
    } else {
      newSelection = [...selectedCategories, category];
    }
    onSelect(newSelection);
  };

  const getDisplayText = () => {
    if (selectedCategories.length === 0) return 'All Tags';
    if (selectedCategories.length === 1) return selectedCategories[0];
    return `${selectedCategories.length} Tags Selected`;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect([]);
  };

  return (
    <div className={`relative w-full ${className}`}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-200 text-sm text-gray-900 bg-white flex justify-between items-center hover:bg-gray-50 transition-colors rounded-lg focus:border-[#191919]/50 focus:ring-[#191919]/50 focus:outline-none"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedCategories.length > 0 && (
            <X
              className="h-4 w-4 text-[#191919] hover:text-[#191919]/80 cursor-pointer"
              onClick={handleClear}
            />
          )}
          <ChevronsUpDown className="h-4 w-4 text-[#191919]" />
        </div>
      </button>
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-white border border-gray-200 shadow-lg max-h-60 overflow-y-auto rounded-lg"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search categories..."
            className="w-full p-2 border-b border-gray-200 text-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#191919]"
          />
          {filteredCategories.map((category, index) => (
            <div
              key={index}
              className="p-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-900 flex justify-between items-center"
              onClick={() => handleSelect(category)}
            >
              <span>{category}</span>
              {selectedCategories.includes(category) && (
                <Check className="h-4 w-4 text-[#191919]" />
              )}
            </div>
          ))}
          {filteredCategories.length === 0 && (
            <div className="p-2 text-sm text-gray-500">
              No matching categories
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CategoryFilter;
