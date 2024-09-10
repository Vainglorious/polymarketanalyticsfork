'use client';
import './dashboard.css';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '@/components/ui/Dashboard/card';
import { DollarSignIcon, CalculatorIcon, HandshakeIcon } from 'lucide-react';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue
} from '@/components/ui/Dashboard/select';
import { DataTable } from '@/components/ui/Dashboard/data-table';
import { columns } from '@/components/ui/Dashboard/columns';
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Label,
  Pie,
  PieChart,
  Cell
} from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/Dashboard/chart';
import { format, startOfMonth } from 'date-fns';

interface Item {
  question: string;
  trader: string;
  trader_name: string;
  active_deal: boolean;
  invested_usd: number;
  realized_gain_usd: number;
  unrealized_gain_usd: number;
  realized_gain_pct: number;
  unrealized_gain_pct: number;
  last_trade_dttm: Date;
}

const getData = async () => {
  const res = await fetch('/api/user-markets', { method: 'POST' });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const text = await res.text();
  if (!text) {
    throw new Error('Empty response from server');
  }
  return JSON.parse(text);
};

const CustomTooltip = ({
  active,
  payload,
  label
}: {
  active: boolean;
  payload: any;
  label: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-2 border border-gray-300 rounded shadow">
        <p className="font-bold">{format(new Date(label), 'MMMM yyyy')}</p>
        <p>Count: {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

const useFilteredItems = (
  items: Item[],
  selectedTrader: string | null,
  selectedQuestion: string | null
) => {
  return useMemo(() => {
    return items.filter((item) => {
      const traderMatch =
        selectedTrader === 'all' ||
        selectedTrader === null ||
        item.trader === selectedTrader;
      const questionMatch =
        selectedQuestion === 'all' ||
        selectedQuestion === null ||
        item.question === selectedQuestion;
      return traderMatch && questionMatch;
    });
  }, [items, selectedTrader, selectedQuestion]);
};

const useChartData = (filteredItems: Item[]) => {
  return useCallback(() => {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    const allMonths = Array.from({ length: currentMonth + 1 }, (_, i) =>
      new Date(currentYear, i, 1).toISOString()
    );

    const monthCounts = filteredItems.reduce(
      (acc, item) => {
        const monthKey = startOfMonth(
          new Date(item.last_trade_dttm)
        ).toISOString();
        acc[monthKey] = (acc[monthKey] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return allMonths.map((monthKey) => ({
      date: monthKey,
      count: monthCounts[monthKey] || 0
    }));
  }, [filteredItems]);
};

const usePieData = (filteredItems: Item[], gainType: string) => {
  return useCallback(() => {
    const gainsByQuestion = filteredItems.reduce(
      (acc: Record<string, number>, item: Item) => {
        if (!acc[item.question]) {
          acc[item.question] = 0;
        }
        acc[item.question] =
          (acc[item.question] || 0) + (item[gainType as keyof Item] as number);
        return acc;
      },
      {} as Record<string, number>
    );

    return Object.entries(gainsByQuestion)
      .filter(([_, value]) => value > 0) // Filter out negative values
      .map(([question, value], index) => ({
        question,
        value,
        fill: `hsl(var(--chart-${(index % 5) + 1}))`
      }));
  }, [filteredItems, gainType]);
};

const useTotalGains = (filteredItems: Item[], gainType: string) => {
  return useMemo(() => {
    return filteredItems.reduce(
      (acc: number, item: Item) =>
        acc + (item[gainType as keyof Item] as number),
      0
    );
  }, [filteredItems, gainType]);
};

const FilterSelect = ({
  items,
  uniqueItems,
  placeholder,
  onChange
}: {
  items: Item[];
  uniqueItems: string[];
  placeholder: string;
  onChange: (value: string) => void;
}) => (
  <Select onValueChange={onChange}>
    <SelectTrigger className="bg-white">
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent className="bg-white">
      <SelectItem value="all">&lt;All&gt;</SelectItem>
      {uniqueItems.sort().map((item, index) => {
        const itemName =
          items.find((i) => i.trader === item)?.trader_name || item;
        return (
          <SelectItem key={index} value={item}>
            {itemName}
          </SelectItem>
        );
      })}
    </SelectContent>
  </Select>
);

const SummaryCard = ({
  title,
  icon: Icon,
  value
}: {
  title: string;
  icon: React.ElementType;
  value: string | number;
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold mb-4">{value}</div>
    </CardContent>
  </Card>
);

const BarCard = ({
  title,
  icon: Icon,
  chartConfig,
  chartData
}: {
  title: string;
  icon: React.ElementType;
  chartConfig: ChartConfig;
  chartData: any;
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <ChartContainer config={chartConfig} className="h-[200px]">
        <BarChart data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) => format(new Date(value), 'MMM')}
          />
          <YAxis axisLine={false} tickLine={false} tickMargin={10} />
          <ChartTooltip
            cursor={false}
            content={({ active, payload, label }) => (
              <CustomTooltip
                active={!!active}
                payload={payload}
                label={label}
              />
            )}
            wrapperStyle={{
              backgroundColor: 'white',
              border: 'none'
            }}
          />
          <Bar
            dataKey="count"
            fill="var(--color-count)"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ChartContainer>
    </CardContent>
  </Card>
);

const PieChartCard = ({
  title,
  icon: Icon,
  pieChartData,
  pieChartConfig
}: {
  title: string;
  icon: React.ElementType;
  pieChartData: any;
  pieChartConfig: ChartConfig;
}) => (
  <Card className="flex flex-col">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent className="flex-1 pb-0">
      {pieChartData.length === 0 ? (
        <div className="text-2xl font-bold mb-4 text-gray-500">n/a</div>
      ) : (
        <ChartContainer
          config={pieChartConfig}
          className="mx-auto aspect-square max-h-[250px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
              wrapperStyle={{
                backgroundColor: 'white',
                border: 'none'
              }}
            />
            <Pie
              data={pieChartData}
              dataKey="value"
              nameKey="question"
              innerRadius={60}
              outerRadius={80}
              strokeWidth={5}
            >
              {pieChartData.map((entry: { fill: string }, index: number) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
              <Label
                content={({ viewBox }) => {
                  if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-3xl font-bold"
                        >
                          $
                          {pieChartData
                            .reduce(
                              (acc: number, entry: { value: number }) =>
                                acc + entry.value,
                              0
                            )
                            .toLocaleString(undefined, {
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0
                            })}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground"
                        >
                          Total Wins
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      )}
    </CardContent>
  </Card>
);

export function Dashboard() {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedTrader, setSelectedTrader] = useState<string | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getData();
      setItems(data.data);
      console.log(data);
    };

    fetchData();
  }, []);

  const uniqueTraders = Array.from(new Set(items.map((item) => item.trader)));
  const uniqueQuestions = Array.from(
    new Set(items.map((item) => item.question))
  );

  const filteredItems = useFilteredItems(
    items,
    selectedTrader,
    selectedQuestion
  );
  const chartData = useChartData(filteredItems)();
  const pieChartData = usePieData(filteredItems, 'realized_gain_usd')();
  const unrealizedPieChartData = usePieData(
    filteredItems,
    'unrealized_gain_usd'
  )();
  const totalRealizedGains = useTotalGains(filteredItems, 'realized_gain_usd');
  const totalUnrealizedGains = useTotalGains(
    filteredItems,
    'unrealized_gain_usd'
  );

  const chartConfig = {
    count: {
      label: 'Bet Count',
      color: 'hsl(var(--chart-1))'
    }
  } satisfies ChartConfig;

  const pieChartConfig = {
    value: {
      label: 'Realized Gains'
    }
  } satisfies ChartConfig;

  return (
    <main className="flex-grow bg-gray-100">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0 ">
          <h1 className="text-3xl font-bold mb-6 text-black">
            Polymarket Bets <span className="text-gray-500 text-sm">2024</span>
          </h1>

          {/* Filters Row */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
            <FilterSelect
              items={items}
              uniqueItems={uniqueTraders}
              placeholder="Trader"
              onChange={setSelectedTrader}
            />
            <FilterSelect
              items={items}
              uniqueItems={uniqueQuestions}
              placeholder="Question"
              onChange={setSelectedQuestion}
            />
          </div>

          {/* Summary Numbers */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
            <SummaryCard
              title="Total Bets"
              icon={HandshakeIcon}
              value={filteredItems.length}
            />
            <SummaryCard
              title="Net Realized P/L"
              icon={CalculatorIcon}
              value={`$${totalRealizedGains.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}`}
            />
            <SummaryCard
              title="Net Unrealized P/L"
              icon={CalculatorIcon}
              value={`$${totalUnrealizedGains.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}`}
            />
          </div>

          {/* Summary Numbers */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
            <BarCard
              title="Bets by Month"
              icon={HandshakeIcon}
              chartConfig={chartConfig}
              chartData={chartData}
            />
            <PieChartCard
              title="Total Realized Wins"
              icon={DollarSignIcon}
              pieChartData={pieChartData}
              pieChartConfig={pieChartConfig}
            />
            <PieChartCard
              title="Total Unrealized Wins"
              icon={DollarSignIcon}
              pieChartData={unrealizedPieChartData}
              pieChartConfig={pieChartConfig}
            />
          </div>

          {/* Data Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Bets</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable columns={columns} data={filteredItems} />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
