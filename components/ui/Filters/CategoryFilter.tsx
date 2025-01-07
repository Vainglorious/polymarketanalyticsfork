import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';

interface CategoryFilterProps {
  categories: string[];
  selectedCategories: string[];
  onSelect: (categories: string[]) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategories,
  onSelect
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
    if (selectedCategories.length === 0) return 'All Categories';
    if (selectedCategories.length === 1) return selectedCategories[0];
    return `${selectedCategories.length} Categories Selected`;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect([]);
  };

  return (
    <div className="relative w-full bg-white">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-orange-900/60 text-sm text-white bg-black flex justify-between items-center hover:bg-orange-950 transition-colors"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedCategories.length > 0 && (
            <X
              className="h-4 w-4 text-orange-500 hover:text-orange-400 cursor-pointer"
              onClick={handleClear}
            />
          )}
          <ChevronsUpDown className="h-4 w-4 text-orange-500" />
        </div>
      </button>
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-black border border-orange-500 shadow-lg max-h-60 overflow-y-auto"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search categories..."
            className="w-full p-2 border-b border-orange-500 text-sm text-white bg-black placeholder-gray-400"
          />
          {filteredCategories.map((category, index) => (
            <div
              key={index}
              className="p-2 hover:bg-orange-950 cursor-pointer text-sm text-white flex justify-between items-center"
              onClick={() => handleSelect(category)}
            >
              <span>{category}</span>
              {selectedCategories.includes(category) && (
                <Check className="h-4 w-4 text-orange-500" />
              )}
            </div>
          ))}
          {filteredCategories.length === 0 && (
            <div className="p-2 text-sm text-gray-400">
              No matching categories
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CategoryFilter;
