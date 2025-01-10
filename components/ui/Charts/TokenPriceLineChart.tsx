import React, { useRef } from 'react';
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
  Legend
} from 'recharts';

interface PriceDataPoint {
  dt: string;
  token_id: string;
  price: number;
  question: string;
  outcomes: string[];
}

interface TokenPriceLineChartProps {
  title: string;
  subtitle?: string;
  data: PriceDataPoint[];
  selectedEventTitle?: string;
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
  return `$${value.toFixed(3)}`;
};

// Array of colors for different lines
const COLORS = [
  '#1652f0', // Primary Blue
  '#4c7bf7', // Light Blue
  '#82a4ff', // Lighter Blue
  '#22c55e', // Green
  '#ef4444', // Red
  '#6366f1', // Indigo
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#14b8a6', // Teal
  '#f59e0b' // Amber
];

export function TokenPriceLineChart({
  title,
  subtitle,
  data,
  selectedEventTitle
}: TokenPriceLineChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  // Process data to group by date and include all token prices
  const processedData = React.useMemo(() => {
    const dateMap = new Map();
    const tokenSet = new Set<string>();
    const tokenInfo = new Map<
      string,
      {
        question: string;
        outcomes: string[];
        lastValue: number;
        lastDate: string;
      }
    >();
    let maxPrice = 0;
    let minPrice = 1;

    data.forEach((point) => {
      const date = formatDate(point.dt);
      tokenSet.add(point.token_id);
      maxPrice = Math.max(maxPrice, point.price);
      minPrice = Math.min(minPrice, point.price);

      // Update or set token info with the latest value
      if (
        !tokenInfo.has(point.token_id) ||
        new Date(point.dt) > new Date(tokenInfo.get(point.token_id)!.lastDate)
      ) {
        tokenInfo.set(point.token_id, {
          question: point.question,
          outcomes: point.outcomes,
          lastValue: point.price,
          lastDate: point.dt
        });
      }

      if (!dateMap.has(date)) {
        dateMap.set(date, { date });
      }
      dateMap.get(date)[`price_${point.token_id}`] = point.price;
    });

    // Sort tokens by their last value
    const sortedTokens = Array.from(tokenSet).sort((a, b) => {
      const aLastValue = tokenInfo.get(a)!.lastValue;
      const bLastValue = tokenInfo.get(b)!.lastValue;
      return bLastValue - aLastValue;
    });

    // Add a small buffer to the max price for better visualization
    maxPrice = Math.min(1, maxPrice + maxPrice * 0.1);
    // Ensure min price doesn't go below 0
    minPrice = Math.max(0, minPrice - minPrice * 0.1);

    return {
      data: Array.from(dateMap.values()),
      tokens: sortedTokens,
      tokenInfo,
      maxPrice,
      minPrice
    };
  }, [data]);

  // Calculate interval based on screen width
  const [width, setWidth] = React.useState(window.innerWidth);

  React.useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const interval = React.useMemo(() => {
    if (width < 640) {
      return Math.floor(processedData.data.length / 3);
    } else if (width < 1024) {
      return Math.floor(processedData.data.length / 6);
    }
    return Math.floor(processedData.data.length / 10);
  }, [processedData.data.length, width]);

  return (
    <Card className="w-full bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader>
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
      </CardHeader>
      <CardContent>
        <div className="flex flex-col" ref={chartRef}>
          <style>
            {`
              .legend-scroll::-webkit-scrollbar {
                width: 4px;
              }
              .legend-scroll::-webkit-scrollbar-track {
                background: #f9fafb;
              }
              .legend-scroll::-webkit-scrollbar-thumb {
                background: #1652f0;
                border-radius: 4px;
              }
            `}
          </style>
          <div className="h-[250px] sm:h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={processedData.data}
                margin={{
                  top: 0,
                  right: 10,
                  left: 0,
                  bottom: 5
                }}
              >
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: width < 640 ? 10 : 11, fill: '#6b7280' }}
                  interval={interval}
                  height={25}
                  stroke="#e5e7eb"
                />
                <YAxis
                  tick={{ fontSize: width < 640 ? 10 : 11, fill: '#6b7280' }}
                  tickFormatter={(value) => `$${value.toFixed(2)}`}
                  domain={[processedData.minPrice, processedData.maxPrice]}
                  width={width < 640 ? 35 : 45}
                  stroke="#e5e7eb"
                />
                <Tooltip
                  formatter={(value: number, name: string) => {
                    const tokenId = name.replace('price_', '');
                    const info = processedData.tokenInfo.get(tokenId);
                    return [
                      formatValue(value),
                      info?.outcomes?.[0] || info?.question || name
                    ];
                  }}
                  contentStyle={{
                    fontSize: width < 640 ? '12px' : '14px',
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '4px',
                    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                    color: '#374151'
                  }}
                />
                <Legend
                  formatter={(value: string) => {
                    const tokenId = value.replace('price_', '');
                    const info = processedData.tokenInfo.get(tokenId);
                    return info?.outcomes?.[0] || info?.question || value;
                  }}
                  wrapperStyle={{
                    color: '#374151',
                    maxHeight: '100px',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    paddingTop: '10px',
                    fontSize: '0.7rem',
                    lineHeight: '1.1',
                    width: '100%'
                  }}
                  className="legend-scroll"
                  iconSize={6}
                  layout="horizontal"
                  align="center"
                  verticalAlign="bottom"
                />
                {processedData.tokens.map((tokenId, index) => (
                  <Line
                    key={tokenId}
                    type="monotone"
                    dataKey={`price_${tokenId}`}
                    stroke={COLORS[index % COLORS.length]}
                    strokeWidth={width < 640 ? 1.5 : 2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
