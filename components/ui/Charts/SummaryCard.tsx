import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SummaryCardProps {
  title: string;
  icon: React.ElementType;
  value: string | number;
  isGain?: boolean | null;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  icon: Icon,
  value,
  isGain
}) => {
  const numericValue =
    typeof value === 'string'
      ? parseFloat(value.replace(/[^0-9.-]+/g, ''))
      : value;
  const textColorClass =
    isGain === undefined
      ? 'text-gray-900'
      : isGain
        ? 'text-data-good bg-data-good/10 px-4 py-2 rounded-full inline-block'
        : 'text-data-bad bg-data-bad/10 px-4 py-2 rounded-full inline-block';

  return (
    <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-900">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-off-black" />
      </CardHeader>
      <CardContent>
        <div className="min-h-[48px] flex items-center">
          <div className={`text-2xl font-bold ${textColorClass}`}>{value}</div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SummaryCard;
