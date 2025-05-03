import React, { useState, KeyboardEvent, useRef, useEffect } from 'react';
import { X, Plus, Minus } from 'lucide-react';

interface TagsInputProps {
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  placeholder?: string;
  className?: string;
}

type TagOperator = 'AND' | 'OR' | 'NOT';

// Extract operator from tag if present
const getTagOperator = (tag: string): TagOperator | null => {
  if (tag.startsWith('+')) return 'AND';
  if (tag.startsWith('|')) return 'OR';
  if (tag.startsWith('-')) return 'NOT';
  return null;
};

// Get clean tag text without operator
const getCleanTag = (tag: string): string => {
  if (tag.startsWith('+') || tag.startsWith('|') || tag.startsWith('-')) {
    return tag.substring(1).trim();
  }
  return tag;
};

// Add operator to tag text
const addOperatorToTag = (
  tag: string,
  operator: TagOperator | null
): string => {
  const cleanTag = getCleanTag(tag);
  if (!cleanTag) return '';

  switch (operator) {
    case 'AND':
      return `+${cleanTag}`;
    case 'OR':
      return `|${cleanTag}`;
    case 'NOT':
      return `-${cleanTag}`;
    default:
      return cleanTag;
  }
};

const TagsInput: React.FC<TagsInputProps> = ({
  tags,
  onTagsChange,
  placeholder = 'Search markets...',
  className = ''
}) => {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Focus input when clicking on the container
  const focusInput = () => {
    inputRef.current?.focus();
  };

  // Add a tag when hitting enter
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault();
      // Check if input already has an operator, otherwise treat as AND
      let newTag = input.trim();
      if (!getTagOperator(newTag)) {
        newTag = `+${newTag}`;
      }

      // Case insensitive comparison to avoid duplicate tags
      const lowerCaseNewTag = getCleanTag(newTag).toLowerCase();
      const isDuplicate = tags.some(
        (tag) =>
          getCleanTag(tag).toLowerCase() === lowerCaseNewTag &&
          getTagOperator(tag) === getTagOperator(newTag)
      );

      if (!isDuplicate) {
        onTagsChange([...tags, newTag]);
      }
      setInput('');
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      // Remove the last tag when backspace is pressed with an empty input
      onTagsChange(tags.slice(0, -1));
    }
  };

  // Remove a specific tag
  const removeTag = (tagToRemove: string) => {
    onTagsChange(tags.filter((tag) => tag !== tagToRemove));
  };

  // Change the operator for a tag
  const cycleTagOperator = (tagIndex: number) => {
    const tag = tags[tagIndex];
    const currentOperator = getTagOperator(tag);
    let newOperator: TagOperator;

    // Cycle through operators: AND -> OR -> NOT -> AND
    if (currentOperator === 'AND') newOperator = 'OR';
    else if (currentOperator === 'OR') newOperator = 'NOT';
    else newOperator = 'AND';

    const newTag = addOperatorToTag(tag, newOperator);
    const newTags = [...tags];
    newTags[tagIndex] = newTag;
    onTagsChange(newTags);
  };

  // Get the appropriate color and icon for tag based on operator
  const getTagStyles = (tag: string) => {
    const operator = getTagOperator(tag);

    switch (operator) {
      case 'AND':
        return {
          bgColor: 'bg-[#1652f0]/10',
          textColor: 'text-[#1652f0]',
          hoverColor: 'hover:bg-[#1652f0]/20',
          icon: <Plus className="h-3 w-3" />
        };
      case 'OR':
        return {
          bgColor: 'bg-green-100',
          textColor: 'text-green-700',
          hoverColor: 'hover:bg-green-200',
          icon: null // Default operator indicator
        };
      case 'NOT':
        return {
          bgColor: 'bg-red-100',
          textColor: 'text-red-700',
          hoverColor: 'hover:bg-red-200',
          icon: <Minus className="h-3 w-3" />
        };
      default:
        return {
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-700',
          hoverColor: 'hover:bg-gray-200',
          icon: null
        };
    }
  };

  return (
    <div
      ref={containerRef}
      className={`flex flex-wrap items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg focus-within:border-[#1652f0]/50 focus-within:ring-1 focus-within:ring-[#1652f0]/50 ${className}`}
      onClick={focusInput}
    >
      {tags.map((tag, index) => {
        const { bgColor, textColor, hoverColor, icon } = getTagStyles(tag);
        const operator = getTagOperator(tag);
        return (
          <div
            key={index}
            className={`flex items-center gap-1 px-2 py-1 rounded-full ${bgColor} ${textColor} text-sm cursor-pointer ${hoverColor} transition-colors`}
            onClick={(e) => {
              e.stopPropagation();
              cycleTagOperator(index);
            }}
          >
            {icon && <span className="mr-1">{icon}</span>}
            {operator === 'OR' && <span>|</span>}
            <span>{getCleanTag(tag)}</span>
            <X
              className="h-3 w-3 cursor-pointer hover:text-red-500 ml-1"
              onClick={(e) => {
                e.stopPropagation();
                removeTag(tag);
              }}
            />
          </div>
        );
      })}
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? placeholder : ''}
        className="flex-1 bg-transparent border-none outline-none text-gray-900 text-sm min-w-[100px]"
      />
    </div>
  );
};

export default TagsInput;
