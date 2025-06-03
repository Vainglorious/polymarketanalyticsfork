'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronsUpDown, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/utils';

interface CategorySelectorProps {
  categories: Array<{ tag: string; event_count: number }> | string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  label?: string; // Keep label prop if needed elsewhere, though not rendered here
  className?: string; // Allow passing custom class names
}

export default function CategorySelector({
  categories,
  selectedCategory,
  onCategoryChange,
  className,
  label = 'Category' // Keep default value
}: CategorySelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Check if categories is an array of objects or strings
  const isObjectArray =
    categories.length > 0 && typeof categories[0] !== 'string';

  // Sort categories by event_count in descending order (if object array)
  // or alphabetically (if string array)
  const sortedCategories = isObjectArray
    ? [...(categories as Array<{ tag: string; event_count: number }>)].sort(
        (a, b) => b.event_count - a.event_count
      )
    : [...(categories as string[])].sort((a, b) => a.localeCompare(b));

  // Filter categories based on search query
  const filteredCategories =
    searchQuery.trim() === ''
      ? isObjectArray
        ? (
            sortedCategories as Array<{ tag: string; event_count: number }>
          ).filter((category) => category.tag !== 'All')
        : (sortedCategories as string[]).filter(
            (category) => category !== 'All'
          )
      : isObjectArray
        ? (
            sortedCategories as Array<{ tag: string; event_count: number }>
          ).filter(
            (category) =>
              category.tag.toLowerCase().includes(searchQuery.toLowerCase()) &&
              category.tag !== 'All'
          )
        : (sortedCategories as string[]).filter(
            (category) =>
              category.toLowerCase().includes(searchQuery.toLowerCase()) &&
              category !== 'All'
          );

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Focus input when dropdown opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      // Timeout needed to allow the input to render before focusing
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [isOpen]);

  const handleSelect = (categoryValue: string) => {
    onCategoryChange(categoryValue);
    setIsOpen(false);
    setSearchQuery(''); // Clear search on select
  };

  const getDisplayValue = () => {
    if (!selectedCategory) return 'Select a category';
    if (isObjectArray) {
      const selectedObj = (
        categories as Array<{ tag: string; event_count: number }>
      ).find((c) => c.tag === selectedCategory);
      return selectedObj ? selectedObj.tag : 'Select a category';
    }
    return selectedCategory;
  };

  return (
    <div className={cn('relative w-full', className)} ref={dropdownRef}>
      <button
        type="button" // Important for form contexts
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full px-3 py-2 h-10 text-sm', // Match shadcn/ui trigger height/padding
          'border border-input', // Match shadcn/ui trigger border
          'ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2', // Match shadcn/ui focus rings
          'disabled:cursor-not-allowed disabled:opacity-50', // Match shadcn/ui disabled state
          'flex items-center justify-between rounded-md', // Layout and rounding
          'bg-white text-gray-700' // Always use grey/black text color regardless of selection state
        )}
      >
        <span className="truncate">{getDisplayValue()}</span>
        <div className="flex items-center">
          {selectedCategory && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onCategoryChange('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  onCategoryChange('');
                }
              }}
              className="mr-1 p-0.5 hover:bg-gray-100 rounded-full cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-[#191919] hover:text-[#191919]/80"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </span>
          )}
          <ChevronsUpDown
            className="h-4 w-4 shrink-0 text-[#191919]" // Changed from text-blue-600 to text-[#191919]
          />
        </div>
      </button>

      {isOpen && (
        <div
          className={cn(
            'absolute z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md', // Match shadcn/ui content style
            'max-h-[400px] overflow-hidden flex flex-col' // Height and layout
          )}
        >
          <div className="p-2 sticky top-0 bg-popover border-b">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                ref={inputRef}
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 py-2 h-9 text-sm" // Keep original input style
                // Prevent button click when interacting with input
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto py-1">
            {' '}
            {/* Add padding for scroll content */}
            {isObjectArray
              ? (
                  filteredCategories as Array<{
                    tag: string;
                    event_count: number;
                  }>
                ).map((category) => (
                  <div
                    key={category.tag}
                    onClick={() => handleSelect(category.tag)}
                    className={cn(
                      'relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground', // Match shadcn/ui item style (using pl-8 for checkmark space)
                      'data-[disabled]:pointer-events-none data-[disabled]:opacity-50' // Match shadcn/ui item disabled state
                    )}
                  >
                    {/* Use absolute positioning for the checkmark like shadcn */}
                    {selectedCategory === category.tag && (
                      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                    <div className="flex items-center justify-between w-full">
                      <span className="truncate">{category.tag}</span>
                      <span className="ml-4 text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-medium whitespace-nowrap flex-shrink-0">
                        {Number(category.event_count).toLocaleString()} Events
                      </span>
                    </div>
                  </div>
                ))
              : (filteredCategories as string[]).map((category) => (
                  <div
                    key={category}
                    onClick={() => handleSelect(category)}
                    className={cn(
                      'relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground', // Match shadcn/ui item style
                      'data-[disabled]:pointer-events-none data-[disabled]:opacity-50' // Match shadcn/ui item disabled state
                    )}
                  >
                    {selectedCategory === category && (
                      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                    {category}
                  </div>
                ))}
            {filteredCategories.length === 0 && (
              <div className="py-2 px-2 text-center text-sm text-muted-foreground">
                No matching categories found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
