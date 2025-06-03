import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

// Dynamically import ApexCharts to avoid SSR issues
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

interface PriceDataPoint {
  trade_dt: string;
  token_id: string;
  open_price: number;
  high_price: number;
  low_price: number;
  close_price: number;
  question: string;
}

interface TokenPriceLineChartProps {
  title: string;
  subtitle?: string;
  data: PriceDataPoint[];
  selectedEventTitle?: string;
}

// Array of colors for different lines
const COLORS = [
  '#191919', // Off-black
  '#53B97C', // Good (Green)
  '#E55A47', // Bad (Red)
  '#676767', // Neutral (Gray)
  '#F0AB49', // Not Great (Orange)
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
  const [selectedQuestion, setSelectedQuestion] = useState<string>('');

  // Get unique questions
  const questions = React.useMemo(() => {
    const uniqueQuestions = new Set<string>();
    data.forEach((point) => uniqueQuestions.add(point.question));
    return Array.from(uniqueQuestions).sort((a, b) => a.localeCompare(b));
  }, [data]);

  // Process data to group by token for line chart
  const processedLineData = React.useMemo(() => {
    const tokenData = new Map<
      string,
      { question: string; data: { x: string; y: number }[] }
    >();

    // First, group by token and sort by time
    const groupedData = new Map<string, PriceDataPoint[]>();
    data.forEach((point) => {
      if (!groupedData.has(point.token_id)) {
        groupedData.set(point.token_id, []);
      }
      groupedData.get(point.token_id)!.push(point);
    });

    // Process each token's data
    groupedData.forEach((points, tokenId) => {
      // Sort by time
      points.sort(
        (a, b) =>
          new Date(a.trade_dt).getTime() - new Date(b.trade_dt).getTime()
      );

      // Initialize the series
      tokenData.set(tokenId, {
        question: points[0].question,
        data: []
      });

      const series = tokenData.get(tokenId)!;

      // Add each point, using close price
      points.forEach((point) => {
        series.data.push({
          x: point.trade_dt,
          y: Number(point.close_price.toFixed(3)) // Fix floating point precision
        });
      });
    });

    return Array.from(tokenData.entries()).map(([_, { question, data }]) => ({
      name: question,
      data: data
    }));
  }, [data]);

  // Process data for candle chart
  const processedCandleData = React.useMemo(() => {
    if (!selectedQuestion) return [];

    // Filter data for selected question and sort by time
    return data
      .filter((point) => point.question === selectedQuestion)
      .sort(
        (a, b) =>
          new Date(a.trade_dt).getTime() - new Date(b.trade_dt).getTime()
      )
      .map((point) => ({
        x: point.trade_dt,
        y: [
          point.open_price,
          point.high_price,
          point.low_price,
          point.close_price
        ]
      }));
  }, [data, selectedQuestion]);

  // Line chart options
  const lineChartOptions = {
    chart: {
      type: 'line' as const,
      animations: {
        enabled: true,
        speed: 300,
        animateGradually: {
          enabled: true,
          delay: 50
        },
        dynamicAnimation: {
          enabled: true,
          speed: 350
        }
      },
      toolbar: {
        show: true,
        tools: {
          download: true,
          selection: true,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: true,
          reset: true
        }
      },
      zoom: {
        enabled: true
      }
    },
    colors: COLORS,
    stroke: {
      width: 2,
      curve: 'smooth' as const
    },
    xaxis: {
      type: 'datetime' as const,
      labels: {
        datetimeUTC: false,
        format: 'MMM dd'
      },
      tickAmount: 10
    },
    yaxis: {
      labels: {
        formatter: (value: number) => `$${value.toFixed(3)}`
      },
      tickAmount: 5,
      forceNiceScale: true,
      decimalsInFloat: 3
    },
    tooltip: {
      shared: true,
      x: {
        format: 'MMM dd'
      },
      y: {
        formatter: (value: number) => `$${value.toFixed(3)}`
      }
    },
    legend: {
      position: 'top' as const,
      horizontalAlign: 'left' as const,
      fontSize: '12px',
      fontFamily: 'inherit',
      labels: {
        colors: '#374151'
      },
      offsetY: 20,
      itemMargin: {
        horizontal: 8,
        vertical: 4
      }
    },
    grid: {
      borderColor: '#e5e7eb',
      strokeDashArray: 4,
      padding: {
        top: 20
      },
      xaxis: {
        lines: {
          show: true
        }
      }
    },
    theme: {
      mode: 'light' as const
    }
  };

  // Candle chart options
  const candleChartOptions = {
    ...lineChartOptions,
    chart: {
      ...lineChartOptions.chart,
      type: 'candlestick' as const
    },
    colors: ['#53B97C', '#E55A47'],
    stroke: {
      width: 1
    },
    plotOptions: {
      candlestick: {
        colors: {
          upward: '#53B97C',
          downward: '#E55A47'
        }
      }
    }
  };

  React.useEffect(() => {
    if (questions.length > 0 && !selectedQuestion) {
      setSelectedQuestion(questions[0]);
    }
  }, [questions, selectedQuestion]);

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
        <Tabs defaultValue="line" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="line">Line Chart</TabsTrigger>
            <TabsTrigger value="candle">Candle Chart</TabsTrigger>
          </TabsList>

          <TabsContent value="line">
            <div className="h-[500px] w-full">
              <Chart
                options={lineChartOptions}
                series={processedLineData}
                type="line"
                height="100%"
              />
            </div>
          </TabsContent>

          <TabsContent value="candle">
            <div className="flex gap-4 mb-4">
              <div className="w-1/3">
                <Select
                  value={selectedQuestion}
                  onValueChange={setSelectedQuestion}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a question" />
                  </SelectTrigger>
                  <SelectContent>
                    {questions.map((question) => (
                      <SelectItem key={question} value={question}>
                        {question}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="h-[500px] w-full">
              <Chart
                options={candleChartOptions}
                series={[{ data: processedCandleData }]}
                type="candlestick"
                height="100%"
              />
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
