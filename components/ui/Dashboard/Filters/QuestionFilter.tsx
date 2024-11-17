import React, { useState, useEffect, useRef } from 'react';
import { ChevronsUpDown } from 'lucide-react';

interface QuestionFilterProps {
  questions: string[];
  selectedQuestion: string | null;
  onSelect: (question: string | null) => void;
}

const QuestionFilter: React.FC<QuestionFilterProps> = ({
  questions,
  selectedQuestion,
  onSelect
}) => {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredQuestions = [
    'All',
    ...questions.filter((question) =>
      question.toLowerCase().includes(query.toLowerCase())
    )
  ];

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

  return (
    <div className="relative w-full bg-white">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full p-2 border border-gray-300 rounded text-sm text-black flex justify-between items-center"
      >
        {selectedQuestion || 'All Positions'}
        <ChevronsUpDown className="h-4 w-4 opacity-50" />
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
              className="p-2 hover:bg-gray-100 cursor-pointer text-sm text-black"
              onClick={() => {
                onSelect(question === 'All' ? null : question);
                setShowDropdown(false);
              }}
            >
              {question}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuestionFilter;
