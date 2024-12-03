import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';

interface QuestionFilterProps {
  questions: string[];
  selectedQuestions: string[];
  onSelect: (questions: string[]) => void;
}

const QuestionFilter: React.FC<QuestionFilterProps> = ({
  questions,
  selectedQuestions,
  onSelect
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery('');
  }, [questions]);

  const filteredQuestions = questions.filter((question) =>
    question.toLowerCase().includes(query.toLowerCase())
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

  const handleSelect = (question: string) => {
    let newSelection: string[];
    if (selectedQuestions.includes(question)) {
      newSelection = selectedQuestions.filter((q) => q !== question);
    } else {
      newSelection = [...selectedQuestions, question];
    }
    onSelect(newSelection);
  };

  const getDisplayText = () => {
    if (selectedQuestions.length === 0) return 'All Positions';
    if (selectedQuestions.length === 1) return selectedQuestions[0];
    return `${selectedQuestions.length} Positions Selected`;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent dropdown from opening
    onSelect([]);
  };

  return (
    <div className="relative w-full bg-white">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-300 rounded text-sm text-black flex justify-between items-center"
      >
        <span className="truncate">{getDisplayText()}</span>
        <div className="flex items-center gap-2">
          {selectedQuestions.length > 0 && (
            <X
              className="h-4 w-4 opacity-50 hover:opacity-100 cursor-pointer"
              onClick={handleClear}
            />
          )}
          <ChevronsUpDown className="h-4 w-4 opacity-50" />
        </div>
      </button>
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded shadow-lg max-h-60 overflow-y-auto"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search positions..."
            className="w-full p-2 border-b border-gray-300 text-sm text-black"
          />
          {filteredQuestions.map((question, index) => (
            <div
              key={index}
              className="p-2 hover:bg-gray-100 cursor-pointer text-sm text-black flex justify-between items-center"
              onClick={() => handleSelect(question)}
            >
              <span>{question}</span>
              {selectedQuestions.includes(question) && (
                <Check className="h-4 w-4" />
              )}
            </div>
          ))}
          {filteredQuestions.length === 0 && (
            <div className="p-2 text-sm text-gray-500">
              No matching positions
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionFilter;
