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
    isGain === null || numericValue === 0
      ? 'text-gray-900'
      : numericValue > 0
        ? 'text-green-600'
        : 'text-red-600';

  return (
    <Card className="bg-[#f8fafc]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold mb-4 ${textColorClass}`}>
          {value}
        </div>
      </CardContent>
    </Card>
  );
};

export default SummaryCard;
