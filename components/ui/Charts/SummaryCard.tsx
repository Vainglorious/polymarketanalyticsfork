import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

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
      ? 'text-white'
      : isGain
        ? 'text-white bg-green-900 px-4 py-2 rounded-full inline-block'
        : 'text-white bg-red-900 px-4 py-2 rounded-full inline-block';

  return (
    <Card className="bg-black border-orange-900/30">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-white">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-orange-500" />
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
