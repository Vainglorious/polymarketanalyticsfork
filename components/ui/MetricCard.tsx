'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: number | string | undefined | null;
  format?: 'currency' | 'number' | 'percent';
  icon?: React.ElementType; // Lucide icon component
  isLoading?: boolean;
  className?: string;
  valueClassName?: string;
  iconClassName?: string; // Added: Allow custom class for the icon
  iconBgClassName?: string; // Added: Allow custom class for the icon background
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  format = 'number',
  icon: Icon,
  isLoading = false,
  className,
  valueClassName,
  iconClassName,
  iconBgClassName
}) => {
  const formatValue = (val: number | string | undefined | null): string => {
    if (val === undefined || val === null || isNaN(Number(val))) {
      return 'N/A';
    }
    const num = Number(val);
    switch (format) {
      case 'currency':
        return num < 0
          ? `-$${Math.abs(num).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
          : `$${num.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
      case 'percent':
        return `${num.toFixed(1)}%`;
      case 'number':
      default:
        return num.toLocaleString();
    }
  };

  return (
    <div
      className={cn(
        'bg-white p-4 rounded-lg shadow border border-gray-200 flex items-center space-x-4',
        className
      )}
    >
      {Icon && !isLoading && (
        <div
          className={cn(
            'flex-shrink-0 bg-gray-100 rounded-full p-2', // Default background
            iconBgClassName // Applied here
          )}
        >
          <Icon
            className={cn(
              'h-5 w-5 text-gray-600', // Default color
              iconClassName // Applied here
            )}
          />
        </div>
      )}
      {isLoading ? (
        <div className="flex-grow flex flex-col space-y-2 animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-6 bg-gray-200 rounded w-1/2"></div>
        </div>
      ) : (
        <div className="flex-grow">
          <p className="text-sm text-gray-500 font-medium truncate">{title}</p>
          <p
            className={cn(
              'text-xl font-semibold text-gray-800',
              valueClassName
            )}
          >
            {formatValue(value)}
          </p>
        </div>
      )}
    </div>
  );
};

export default MetricCard;
