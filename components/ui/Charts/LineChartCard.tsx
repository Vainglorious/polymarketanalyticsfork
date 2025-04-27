import React, { useRef, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { Button } from '@/components/ui/Button/Button';
import { Copy, Loader2, Check } from 'lucide-react';
import html2canvas from 'html2canvas';
import { ChartContainer } from '@/components/ui/Chart';

interface LineChartCardProps {
  title: string;
  subtitle?: string;
  data: Array<{ dt: string; daily_pnl_usd: number }>;
  selectedTraderName?: string;
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr + 'T00:00:00Z'); // Force UTC midnight
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: '2-digit',
    timeZone: 'UTC' // Force UTC interpretation
  });
};

const formatValue = (value: number) => {
  const absValue = Math.abs(value);
  if (absValue >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`;
  } else if (absValue >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`;
  }
  return `$${value.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`;
};

export function LineChartCard({
  title,
  subtitle,
  data,
  selectedTraderName
}: LineChartCardProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isCopying, setIsCopying] = useState(false);
  const [showCheck, setShowCheck] = useState(false);

  const copyChartToClipboard = async () => {
    if (!cardRef.current || isCopying) return;

    setIsCopying(true);
    try {
      // Create container with blue background
      const container = document.createElement('div');
      container.style.backgroundColor = '#1652f0';
      container.style.padding = '32px';
      container.style.width = '1200px'; // Fixed width for consistent output

      // Add title if trader name exists
      if (selectedTraderName) {
        const titleDiv = document.createElement('div');
        titleDiv.style.color = '#ffffff';
        titleDiv.style.fontSize = '36px';
        titleDiv.style.fontWeight = 'bold';
        titleDiv.style.textAlign = 'center';
        titleDiv.style.marginBottom = '24px';
        titleDiv.textContent = selectedTraderName;
        container.appendChild(titleDiv);
      }

      // Clone the card and modify it
      const clone = cardRef.current.cloneNode(true) as HTMLElement;

      // Remove copy button from clone
      const copyButton = clone.querySelector('button');
      if (copyButton) copyButton.remove();

      // Style the clone
      clone.style.backgroundColor = '#ffffff';
      clone.style.borderRadius = '8px';
      clone.style.width = '1100px';
      clone.style.margin = '0 auto';

      // Adjust the chart size
      const chartDiv = clone.querySelector('.h-\\[300px\\]');
      if (chartDiv) {
        (chartDiv as HTMLElement).style.height = '400px';
        (chartDiv as HTMLElement).style.width = '100%';
      }

      container.appendChild(clone);

      // Add source text
      const sourceText = document.createElement('div');
      sourceText.textContent = 'Source: PolymarketAnalytics.com';
      sourceText.style.color = '#ffffff';
      sourceText.style.fontSize = '14px';
      sourceText.style.fontStyle = 'italic';
      sourceText.style.textAlign = 'right';
      sourceText.style.marginTop = '16px';
      container.appendChild(sourceText);

      // Temporarily add to document
      document.body.appendChild(container);

      // Generate canvas
      const canvas = await html2canvas(container, {
        backgroundColor: '#1652f0',
        scale: 2,
        logging: false,
        width: 1200,
        height: container.offsetHeight
      });

      // Remove temporary container
      document.body.removeChild(container);

      // Convert to blob and copy
      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]);
            setShowCheck(true);
            setTimeout(() => setShowCheck(false), 2000);
          } catch (err) {
            console.error('Failed to copy:', err);
          }
        }
      }, 'image/png');
    } catch (err) {
      console.error('Failed to generate image:', err);
    } finally {
      setIsCopying(false);
    }
  };

  const formattedData = data.map((point) => ({
    ...point,
    date: formatDate(point.dt),
    year: new Date(point.dt).getFullYear()
  }));

  // Calculate interval based on screen width
  const [width, setWidth] = React.useState(window.innerWidth);

  React.useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Add this new function to handle responsive formatting
  const getResponsiveFormatValue = (value: number) => {
    if (width < 640) {
      // Simplified format for mobile
      const absValue = Math.abs(value);
      if (absValue >= 1000000) {
        return `$${(value / 1000000).toFixed(1)}M`;
      } else if (absValue >= 1000) {
        return `$${(value / 1000).toFixed(0)}k`;
      }
      return `$${value.toFixed(0)}`;
    }
    // Original formatting for desktop
    return formatValue(value);
  };

  // Adjust interval based on screen width
  const interval = React.useMemo(() => {
    if (width < 640) {
      return Math.floor(data.length / 3); // Show even fewer labels on mobile
    } else if (width < 1024) {
      return Math.floor(data.length / 6); // Medium screens
    }
    return Math.floor(data.length / 10); // Desktop
  }, [data.length, width]);

  // Find year boundaries
  const yearBoundaries = formattedData.reduce((acc: number[], point, index) => {
    if (index > 0) {
      const prevYear = formattedData[index - 1].year;
      const currentYear = point.year;
      if (prevYear !== currentYear) {
        acc.push(index);
      }
    }
    return acc;
  }, []);

  // Dynamic Y-axis calculations
  const minValue = Math.min(...data.map((d) => d.daily_pnl_usd));
  const maxValue = Math.max(...data.map((d) => d.daily_pnl_usd));

  // Calculate nice intervals based on data range
  const getAxisConfig = (min: number, max: number) => {
    const range = max - min;
    const buffer = range * 0.1; // Add a 10% buffer to the range
    let adjustedMin = min - buffer;
    let adjustedMax = max + buffer;

    // Ensure that zero is within the Y-axis domain
    if (adjustedMin > 0) adjustedMin = 0;
    if (adjustedMax < 0) adjustedMax = 0;

    const adjustedRange = adjustedMax - adjustedMin;

    // Define intervals in terms of millions and thousands
    const intervals = [
      1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000,
      2000000, 5000000, 10000000, 20000000, 50000000, 100000000
    ];

    const targetNumTicks = 6; // Reduced number of ticks
    const interval =
      intervals.find((i) => adjustedRange / i <= targetNumTicks) ||
      intervals[intervals.length - 1];

    const roundedMin = Math.floor(adjustedMin / interval) * interval;
    const roundedMax = Math.ceil(adjustedMax / interval) * interval;

    // Limit the number of ticks to prevent overcrowding
    const maxTicks = 7;
    const calculatedNumTicks =
      Math.floor((roundedMax - roundedMin) / interval) + 1;
    const numTicks = Math.min(maxTicks, calculatedNumTicks);

    // Generate ticks with even spacing
    const step = (roundedMax - roundedMin) / (numTicks - 1);
    const ticks = Array.from(
      { length: numTicks },
      (_, i) => roundedMin + i * step
    );

    return { min: roundedMin, max: roundedMax, ticks };
  };

  const {
    min: yMin,
    max: yMax,
    ticks: yTicks
  } = getAxisConfig(minValue, maxValue);

  return (
    <Card
      className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full"
      ref={cardRef}
    >
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg sm:text-xl text-gray-900">
            {title}
          </CardTitle>
          {subtitle && (
            <CardDescription className="text-sm text-gray-600">
              {subtitle}
            </CardDescription>
          )}
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={copyChartToClipboard}
          disabled={isCopying || showCheck}
          title="Copy chart to clipboard"
          className="border-gray-200 text-[#1652f0] hover:bg-gray-50"
        >
          {isCopying ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : showCheck ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] sm:h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={formattedData}
              margin={{
                top: 5,
                right: 25,
                left: 10,
                bottom: 5
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e5e7eb"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                interval={interval}
                tick={{
                  fill: '#6b7280',
                  fontSize: 12
                }}
                axisLine={{ stroke: '#e5e7eb' }}
                tickLine={{ stroke: '#e5e7eb' }}
              />
              <YAxis
                tickFormatter={getResponsiveFormatValue}
                tick={{
                  fill: '#6b7280',
                  fontSize: 12
                }}
                axisLine={{ stroke: '#e5e7eb' }}
                tickLine={{ stroke: '#e5e7eb' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '4px',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                }}
                labelStyle={{ color: '#374151', marginBottom: '4px' }}
                itemStyle={{ color: '#1652f0' }}
                formatter={(value: number) => [
                  `$${value.toLocaleString(undefined, {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                  })}`,
                  'PnL'
                ]}
              />
              <Line
                type="monotone"
                dataKey="daily_pnl_usd"
                stroke="#1652f0"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#1652f0' }}
              />
              <ReferenceLine y={0} stroke="#e5e7eb" strokeWidth={1} />
              {yearBoundaries.map((index) => (
                <ReferenceLine
                  key={index}
                  x={formattedData[index].date}
                  stroke="#e5e7eb"
                  strokeDasharray="3 3"
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
