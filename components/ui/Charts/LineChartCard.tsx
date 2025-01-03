import React, { useRef, useState } from 'react';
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
import { Button } from '@/components/ui/Button/Button';
import { Copy, Loader2, Check } from 'lucide-react';
import html2canvas from 'html2canvas';

interface LineChartCardProps {
  title: string;
  subtitle?: string;
  data: Array<{ dt: string; daily_pnl_usd: number }>;
  selectedTraderName?: string;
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
    console.log('Starting copy process...');
    if (!cardRef.current || isCopying) return;

    console.log('Refs validated, starting copy...');
    setIsCopying(true);
    try {
      const container = document.createElement('div');
      container.style.backgroundColor = '#060759';
      container.style.padding = '20px';
      container.style.width = 'fit-content';

      const header = document.createElement('div');
      header.style.display = 'flex';
      header.style.flexDirection = 'column';
      header.style.gap = '8px';
      header.style.marginBottom = '20px';

      const logoContainer = document.createElement('div');
      logoContainer.style.display = 'flex';
      logoContainer.style.alignItems = 'center';
      logoContainer.style.gap = '4px';
      logoContainer.style.height = '16px';

      const logo = document.createElement('img');
      logo.src = '/polymarket.png';
      logo.style.height = '18px';
      logo.style.width = 'auto';
      logo.style.display = 'block';
      logo.style.marginTop = '0px';

      const siteName = document.createElement('span');
      siteName.textContent = 'PolymarketAnalytics.com';
      siteName.style.fontSize = '18px';
      siteName.style.fontWeight = 'bold';
      siteName.style.color = 'white';
      siteName.style.lineHeight = '24px';
      siteName.style.display = 'block';
      siteName.style.marginTop = '-15px';

      logoContainer.appendChild(logo);
      logoContainer.appendChild(siteName);
      header.appendChild(logoContainer);

      if (selectedTraderName) {
        const subtitle = document.createElement('div');
        subtitle.style.color = 'white';
        subtitle.style.fontSize = '36px';
        subtitle.style.fontWeight = 'bold';
        subtitle.style.marginTop = '0px';
        subtitle.style.marginBottom = '4px';
        subtitle.style.textAlign = 'center';
        subtitle.style.width = '100%';
        subtitle.textContent = selectedTraderName;
        header.appendChild(subtitle);
      }

      container.appendChild(header);

      const clone = cardRef.current.cloneNode(true) as HTMLElement;

      const copyButton = clone.querySelector('button');
      if (copyButton) {
        copyButton.remove();
      }

      clone.style.backgroundColor = 'white';
      clone.style.borderRadius = '8px';
      clone.style.padding = '8px';

      const chartContainer = clone.querySelector('[data-chart]');
      if (chartContainer) {
        (chartContainer as HTMLElement).style.width = '500px';
      }

      container.appendChild(clone);
      document.body.appendChild(container);

      const canvas = await html2canvas(container, {
        backgroundColor: '#060759',
        scale: 2,
        logging: false,
        onclone: (clonedDoc, element) => {
          element.style.width = 'fit-content';
          element.style.height = 'fit-content';
        }
      });

      document.body.removeChild(container);

      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({
                'image/png': blob
              })
            ]);
            setShowCheck(true);
            setTimeout(() => setShowCheck(false), 2000);
          } catch (err) {
            console.error('Failed to copy chart:', err);
          }
        }
      }, 'image/png');
    } catch (err) {
      console.error('Failed to generate chart image:', err);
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
    <Card className="bg-[#f8fafc]" ref={cardRef}>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg sm:text-xl">{title}</CardTitle>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            console.log('Button clicked');
            copyChartToClipboard();
          }}
          disabled={isCopying || showCheck}
          title="Copy chart to clipboard"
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
        <div className="h-[300px] sm:h-[400px]" ref={chartRef}>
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
