import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/Card';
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

interface LineChartCardProps {
  title: string;
  subtitle?: string;
  data: Array<{ dt: string; daily_pnl_usd: number }>;
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: '2-digit'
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

export function LineChartCard({ title, subtitle, data }: LineChartCardProps) {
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
    <Card className="bg-[#f8fafc]">
      <CardHeader className="pb-4 md:pb-6">
        <CardTitle>{title}</CardTitle>
        {subtitle && <CardDescription>{subtitle}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="h-[300px] sm:h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={formattedData}
              margin={{
                top: 5,
                right: width < 640 ? 0 : 15,
                left: width < 640 ? 0 : 0,
                bottom: 5
              }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              {yearBoundaries.map((index) => (
                <ReferenceLine
                  key={index}
                  x={formattedData[index].date}
                  stroke="#666"
                  strokeDasharray="3 3"
                />
              ))}
              <ReferenceLine y={0} stroke="#000" strokeWidth={2} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: width < 640 ? 10 : 12 }}
                interval={interval}
                height={30}
              />
              <YAxis
                tick={{ fontSize: width < 640 ? 10 : 12 }}
                tickFormatter={getResponsiveFormatValue}
                domain={[yMin, yMax]}
                ticks={yTicks}
                padding={{ top: 15, bottom: 15 }}
                width={width < 640 ? 40 : 60}
              />
              <Tooltip
                formatter={(value: number) => [
                  getResponsiveFormatValue(value),
                  'PnL'
                ]}
                labelFormatter={(label) => `Date: ${label}`}
                contentStyle={{
                  fontSize: width < 640 ? '12px' : '14px'
                }}
              />
              <Line
                type="monotone"
                dataKey="daily_pnl_usd"
                stroke="hsl(var(--primary))"
                strokeWidth={width < 640 ? 1.5 : 2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
