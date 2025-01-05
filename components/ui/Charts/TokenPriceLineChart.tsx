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
  Legend
} from 'recharts';
import { Button } from '@/components/ui/Button/Button';
import { Copy, Loader2, Check } from 'lucide-react';
import html2canvas from 'html2canvas';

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
  '#1f77b4',
  '#ff7f0e',
  '#2ca02c',
  '#d62728',
  '#9467bd',
  '#8c564b',
  '#e377c2',
  '#7f7f7f',
  '#bcbd22',
  '#17becf'
];

export function TokenPriceLineChart({
  title,
  subtitle,
  data,
  selectedEventTitle
}: TokenPriceLineChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isCopying, setIsCopying] = useState(false);
  const [showCheck, setShowCheck] = useState(false);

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

  const copyChartToClipboard = async () => {
    console.log('Starting copy process...');
    if (!cardRef.current || isCopying) return;

    console.log('Refs validated, starting copy...');
    setIsCopying(true);
    try {
      const container = document.createElement('div');
      container.style.backgroundColor = '#000000';
      container.style.padding = '20px';
      container.style.width = 'fit-content';

      const header = document.createElement('div');
      header.style.display = 'flex';
      header.style.flexDirection = 'column';
      header.style.gap = '8px';
      header.style.marginBottom = '20px';

      const sourceText = document.createElement('span');
      sourceText.textContent = 'Source: PolymarketAnalytics.com';
      sourceText.style.fontSize = '14px';
      sourceText.style.color = '#f97316';
      sourceText.style.fontStyle = 'italic';
      sourceText.style.textAlign = 'right';
      sourceText.style.marginTop = '8px';

      // Add the event title to the top if it exists
      if (selectedEventTitle) {
        const subtitle = document.createElement('div');
        subtitle.style.color = 'white';
        subtitle.style.fontSize = '24px';
        subtitle.style.fontWeight = 'bold';
        subtitle.style.marginTop = '-8px';
        subtitle.style.marginBottom = '4px';
        subtitle.style.textAlign = 'center';
        subtitle.style.width = '100%';
        subtitle.textContent = selectedEventTitle;
        header.appendChild(subtitle);
      }

      container.appendChild(header);

      const clone = cardRef.current.cloneNode(true) as HTMLElement;

      // Remove the card header completely
      const cardHeader = clone.querySelector('[data-card-header]');
      if (cardHeader) {
        cardHeader.remove();
      }

      const copyButton = clone.querySelector('button');
      if (copyButton) {
        copyButton.remove();
      }

      // Adjust the padding of the card content
      const cardContent = clone.querySelector('[class*="CardContent"]');
      if (cardContent) {
        (cardContent as HTMLElement).style.paddingTop = '0px';
      }

      clone.style.backgroundColor = '#000000';
      clone.style.borderRadius = '8px';
      clone.style.padding = '0px';
      clone.style.border = '1px solid #f97316';

      const chartContainer = clone.querySelector('[data-chart]');
      if (chartContainer) {
        (chartContainer as HTMLElement).style.width = '700px';
        (chartContainer as HTMLElement).style.padding = '0px';
        (chartContainer as HTMLElement).style.marginTop = '-32px';
      }

      container.appendChild(clone);
      container.appendChild(sourceText);

      document.body.appendChild(container);

      const canvas = await html2canvas(container, {
        backgroundColor: '#000000',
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
    <Card className="bg-black border-orange-900/30" ref={cardRef}>
      <CardHeader
        className="flex flex-row items-center justify-between"
        data-card-header
      >
        <div>
          <CardTitle className="text-lg sm:text-xl text-white">
            {title}
          </CardTitle>
          {subtitle && (
            <CardDescription className="text-sm text-white">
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
          className="border-orange-500 text-orange-500 hover:bg-orange-500/10"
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
        <div className="flex flex-col" ref={chartRef} data-chart>
          <style>
            {`
              .legend-scroll::-webkit-scrollbar {
                width: 4px;
              }
              .legend-scroll::-webkit-scrollbar-track {
                background: #000;
              }
              .legend-scroll::-webkit-scrollbar-thumb {
                background: #f97316;
                border-radius: 4px;
              }
            `}
          </style>
          <div className="h-[250px] sm:h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={processedData.data}
                margin={{
                  top: 5,
                  right: 10,
                  left: 0,
                  bottom: 5
                }}
              >
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="#f97316"
                  opacity={0.1}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: width < 640 ? 10 : 11, fill: '#fff' }}
                  interval={interval}
                  height={25}
                  stroke="#f97316"
                  opacity={0.5}
                />
                <YAxis
                  tick={{ fontSize: width < 640 ? 10 : 11, fill: '#fff' }}
                  tickFormatter={(value) => `$${value.toFixed(2)}`}
                  domain={[processedData.minPrice, processedData.maxPrice]}
                  width={width < 640 ? 35 : 45}
                  stroke="#f97316"
                  opacity={0.5}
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
                    backgroundColor: 'black',
                    border: '1px solid #f97316',
                    borderRadius: '4px',
                    color: '#f97316'
                  }}
                />
                <Legend
                  formatter={(value: string) => {
                    const tokenId = value.replace('price_', '');
                    const info = processedData.tokenInfo.get(tokenId);
                    return info?.outcomes?.[0] || info?.question || value;
                  }}
                  wrapperStyle={{
                    color: '#f97316',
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
