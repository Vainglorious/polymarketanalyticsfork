import React from 'react';

interface PositionRankedItem {
  rank: number;
  event_title: string;
  question: string;
  event_id: string;
  value: number;
  market_icon?: string;
  percentage: number;
}

interface PositionRankedListProps {
  title: string;
  subtitle: string;
  data: Array<{
    rank?: number;
    question: string;
    event_title?: string;
    actual_question?: string;
    event_id?: string;
    market_icon?: string;
    value: number;
    fill?: string;
  }>;
  formatValue?: (value: number) => string;
  maxItems?: number;
  barColor?: string;
}

const PositionRankedList: React.FC<PositionRankedListProps> = ({
  title,
  subtitle,
  data,
  formatValue = (value) =>
    `$${value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
  maxItems = 8,
  barColor = '#676767'
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full rounded-xl">
        <div className="p-3 border-b border-gray-200 bg-[#191919] rounded-t-xl">
          <h3 className="text-lg text-white font-semibold">{title}</h3>
          <p className="text-xs text-white/70 mt-0.5">{subtitle}</p>
        </div>
        <div className="p-2 flex justify-center items-center h-32">
          <div className="text-2xl font-bold text-gray-500">n/a</div>
        </div>
      </div>
    );
  }

  const totalValue = data.reduce((sum, item) => sum + item.value, 0);
  const displayData = data; // Show all data instead of slicing
  const maxValue = Math.max(...data.map((item) => item.value));

  // Parse the combined question field to extract event_title and question
  const parseQuestion = (combinedQuestion: string) => {
    const parts = combinedQuestion.split(' - ');
    return {
      event_title: parts[0] || combinedQuestion,
      question: parts[1] || ''
    };
  };

  // Transform data to include ranks and percentages
  const rankedData: PositionRankedItem[] = displayData.map((item, index) => {
    // Check if we already have the enhanced data structure
    if (item.event_title && item.actual_question && item.rank) {
      return {
        rank: item.rank,
        event_title: item.event_title,
        question: item.actual_question,
        event_id: item.event_id || '',
        value: item.value,
        market_icon: item.market_icon,
        percentage: (item.value / maxValue) * 100
      };
    }

    // Fallback to parsing the combined question field
    const parsed = parseQuestion(item.question);
    return {
      rank: index + 1,
      event_title: parsed.event_title,
      question: parsed.question,
      event_id: item.event_id || '',
      value: item.value,
      market_icon: item.market_icon,
      percentage: (item.value / maxValue) * 100
    };
  });

  return (
    <div className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full rounded-xl">
      <div className="p-3 border-b border-gray-200 bg-[#191919] rounded-t-xl">
        <h3 className="text-lg text-white font-semibold">{title}</h3>
        <p className="text-xs text-white/70 mt-0.5">{subtitle}</p>
      </div>
      <div className="p-2">
        <div className="space-y-1 max-h-[400px] overflow-y-auto">
          {rankedData.map((item) => {
            const valuePercentage = (item.value / totalValue) * 100;

            return (
              <div
                key={`${item.rank}-${item.event_title}`}
                className="flex items-center gap-2 p-1.5 hover:bg-gray-50 rounded-md transition-colors"
              >
                {/* Rank */}
                <div className="flex-shrink-0 w-6 text-center">
                  <span className="text-xs font-medium text-gray-500">
                    #{item.rank}
                  </span>
                </div>

                {/* Event Icon */}
                <div className="flex-shrink-0">
                  {item.market_icon ? (
                    <img
                      src={item.market_icon}
                      alt={item.event_title}
                      className="w-6 h-6 rounded-full border border-gray-200"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-[10px] text-gray-500">📊</span>
                    </div>
                  )}
                </div>

                {/* Event Title and Value */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <div className="min-w-0 flex-1 mr-2">
                      <a
                        href={`/markets/${item.event_id}`}
                        className="text-xs font-medium text-gray-900 hover:text-gray-700 underline truncate block"
                        title={item.event_title}
                      >
                        {item.event_title}
                      </a>
                      {item.question && (
                        <p
                          className="text-[10px] text-gray-600 truncate"
                          title={item.question}
                        >
                          {item.question}
                        </p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-xs font-semibold text-gray-900 block">
                        {formatValue(item.value)}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        {valuePercentage.toFixed(1)}% of Portfolio
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full transition-all duration-300"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: barColor
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PositionRankedList;
