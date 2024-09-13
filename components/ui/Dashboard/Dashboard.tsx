'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { DollarSignIcon, CalculatorIcon, HandshakeIcon } from 'lucide-react';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue
} from './select';
import { DataTable } from './data-table';
import { columns } from './columns';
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
} from './chart';
import { format, startOfMonth } from 'date-fns';
import { Tables } from '@/types_db';
import { useRouter } from 'next/navigation';

type Price = Tables<'prices'>;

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
  question_slug: string;
  created_at: Date;
}

const getData = async (selectedTraderName: string | null) => {
  const res = await fetch('/api/user-markets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ trader_name: selectedTraderName })
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const text = await res.text();
  if (!text) {
    throw new Error('Empty response from server');
  }
  return JSON.parse(text);
};

const getTraders = async () => {
  const res = await fetch('/api/traders', { method: 'POST' });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  return data.data.map((item: { trader_name: string }) => item.trader_name);
};

const CustomTooltip = ({
  active,
  payload,
  label,
  valueKey
}: {
  active: boolean;
  payload: any;
  label: string;
  valueKey: 'count' | 'volume';
}) => {
  if (active && payload && payload.length) {
    const value = payload[0].value;
    return (
      <div className="bg-white p-2 border border-gray-300 rounded shadow">
        <p className="font-bold">{format(new Date(label), 'MMMM yyyy')}</p>
        <p>
          {valueKey === 'count'
            ? `Count: ${value}`
            : `Volume: $${value.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}`}
        </p>
      </div>
    );
  }
  return null;
};

const useFilteredItems = (
  items: Item[],
  selectedTraderName: string | null,
  selectedQuestion: string | null
) => {
  return useMemo(() => {
    return items.filter((item) => {
      const traderMatch =
        selectedTraderName === 'all' ||
        selectedTraderName === null ||
        item.trader_name === selectedTraderName;
      const questionMatch =
        selectedQuestion === 'all' ||
        selectedQuestion === null ||
        item.question === selectedQuestion;
      return traderMatch && questionMatch;
    });
  }, [items, selectedTraderName, selectedQuestion]);
};

const useChartData = (filteredItems: Item[]) => {
  return useCallback(() => {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    const allMonths = Array.from({ length: currentMonth + 1 }, (_, i) =>
      new Date(currentYear, i, 1).toISOString()
    );

    const monthData = filteredItems.reduce(
      (acc, item) => {
        const monthKey = startOfMonth(
          new Date(item.last_trade_dttm)
        ).toISOString();
        if (!acc[monthKey]) {
          acc[monthKey] = { count: 0, volume: 0 };
        }
        acc[monthKey].count += 1;
        acc[monthKey].volume += item.invested_usd;
        return acc;
      },
      {} as Record<string, { count: number; volume: number }>
    );

    return allMonths.map((monthKey) => ({
      date: monthKey,
      count: monthData[monthKey]?.count || 0,
      volume: monthData[monthKey]?.volume || 0
    }));
  }, [filteredItems]);
};

const gainColors = [
  'hsl(var(--chart-gain-1))',
  'hsl(var(--chart-gain-2))',
  'hsl(var(--chart-gain-3))',
  'hsl(var(--chart-gain-4))',
  'hsl(var(--chart-gain-5))'
];

const lossColors = [
  'hsl(var(--chart-loss-1))',
  'hsl(var(--chart-loss-2))',
  'hsl(var(--chart-loss-3))',
  'hsl(var(--chart-loss-4))',
  'hsl(var(--chart-loss-5))'
];

const pieChartConfigGains = {
  value: {
    label: 'Realized Gains'
  }
} satisfies ChartConfig;

const pieChartConfigLosses = {
  value: {
    label: 'Realized Losses'
  }
} satisfies ChartConfig;

const usePieData = (
  filteredItems: Item[],
  gainType: string,
  isLoss: boolean = false
) => {
  return useCallback(() => {
    const gainsByQuestion = filteredItems.reduce(
      (acc: Record<string, number>, item: Item) => {
        if (!acc[item.question]) {
          acc[item.question] = 0;
        }
        const value = item[gainType as keyof Item] as number;
        if ((isLoss && value < 0) || (!isLoss && value > 0)) {
          acc[item.question] += Math.abs(value);
        }
        return acc;
      },
      {} as Record<string, number>
    );

    return Object.entries(gainsByQuestion)
      .filter(([_, value]) => value > 0)
      .sort((a, b) => b[1] - a[1]) // Sort by value in descending order
      .map(([question, value], index) => ({
        question,
        value,
        fill: isLoss ? lossColors[index % 5] : gainColors[index % 5]
      }));
  }, [filteredItems, gainType, isLoss]);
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
  onChange,
  disabled,
  value,
  isSubscribed
}: {
  items: Item[];
  uniqueItems: string[];
  placeholder: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  value: string;
  isSubscribed: boolean;
}) => (
  <Select
    onValueChange={onChange}
    disabled={disabled || !isSubscribed}
    value={value}
  >
    <SelectTrigger className="bg-white text-black">
      <SelectValue
        placeholder={isSubscribed ? placeholder : 'Subscribe to select trader'}
        className="text-black"
      />
    </SelectTrigger>
    <SelectContent className="bg-white text-black">
      {uniqueItems.sort().map((item, index) => (
        <SelectItem key={index} value={item}>
          {item}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

const SummaryCard = ({
  title,
  icon: Icon,
  value,
  isGain
}: {
  title: string;
  icon: React.ElementType;
  value: string | number;
  isGain?: boolean | null;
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
    <Card>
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

const BarCard = ({
  title,
  icon: Icon,
  chartConfig,
  chartData,
  valueKey
}: {
  title: string;
  icon: React.ElementType;
  chartConfig: ChartConfig;
  chartData: any;
  valueKey: 'count' | 'volume';
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent className="md:min-h-[250px]">
      <ChartContainer config={chartConfig}>
        <BarChart data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) => format(new Date(value), 'MMM')}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickMargin={10}
            tickFormatter={(value) =>
              valueKey === 'volume' ? `$${value.toLocaleString()}` : value
            }
          />
          <ChartTooltip
            cursor={false}
            content={({ active, payload, label }) => (
              <CustomTooltip
                active={!!active}
                payload={payload}
                label={label}
                valueKey={valueKey}
              />
            )}
            wrapperStyle={{
              backgroundColor: 'white',
              border: 'none'
            }}
          />
          <Bar
            dataKey={valueKey}
            fill={chartConfig[valueKey].color}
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
  pieChartConfig,
  isLoss
}: {
  title: string;
  icon: React.ElementType;
  pieChartData: any;
  pieChartConfig: ChartConfig;
  isLoss: boolean;
}) => (
  <Card>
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
          className="mx-auto w-full max-w-[250px] aspect-square"
        >
          <PieChart width={250} height={250}>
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
                          Total $USD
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

const chartConfig = {
  count: {
    label: 'Bet Count',
    color: 'hsl(var(--chart-1))'
  },
  volume: {
    label: 'Invested Amount',
    color: 'hsl(var(--chart-2))'
  }
} satisfies ChartConfig;

type Subscription = Tables<'subscriptions'>;
type Product = Tables<'products'>;
type ProductWithPrices = Product & { prices: Price[] };
interface PriceWithProduct extends Price {
  products: Product | null;
}
interface SubscriptionWithProduct extends Subscription {
  prices: PriceWithProduct | null;
}

interface DashboardProps {
  subscription: SubscriptionWithProduct | null;
  products: ProductWithPrices[];
  handleStripeCheckout: (price: Price) => Promise<void>;
  priceIdLoading: string | undefined;
}

export function Dashboard({
  subscription,
  products,
  handleStripeCheckout,
  priceIdLoading
}: DashboardProps) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [selectedTraderName, setSelectedTraderName] =
    useState<string>('Wook Capital');
  const [traderNames, setTraderNames] = useState<string[]>([]);
  const [isLoadingTraders, setIsLoadingTraders] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getData(selectedTraderName);
      setItems(data.data);
      console.log(data);
    };

    const fetchTraders = async () => {
      try {
        const tradersData = await getTraders();
        const uniqueTraderNames = Array.from(new Set(tradersData as string[]));
        setTraderNames(uniqueTraderNames);

        // If "Wook Capital" is not in the list, add it
        if (!uniqueTraderNames.includes('Wook Capital')) {
          setTraderNames((prev) => [...prev, 'Wook Capital']);
        }
      } catch (error) {
        console.error('Error fetching traders:', error);
      } finally {
        setIsLoadingTraders(false);
      }
    };

    fetchData();
    fetchTraders();
  }, [selectedTraderName]);

  const filteredItems = useFilteredItems(items, selectedTraderName, null);
  const chartData = useChartData(filteredItems)();
  const realizedGainsPieChartData = usePieData(
    filteredItems,
    'realized_gain_usd',
    false
  )();
  const realizedLossesPieChartData = usePieData(
    filteredItems,
    'realized_gain_usd',
    true
  )();
  const unrealizedGainsPieChartData = usePieData(
    filteredItems,
    'unrealized_gain_usd',
    false
  )();
  const unrealizedLossesPieChartData = usePieData(
    filteredItems,
    'unrealized_gain_usd',
    true
  )();
  const totalRealizedGains = useTotalGains(filteredItems, 'realized_gain_usd');
  const totalUnrealizedGains = useTotalGains(
    filteredItems,
    'unrealized_gain_usd'
  );

  const maxCreatedAt = useMemo(() => {
    if (filteredItems.length === 0) return null;
    return new Date(
      Math.max(
        ...filteredItems.map((item) => new Date(item.created_at).getTime())
      )
    );
  }, [filteredItems]);

  const isSubscribed = !!subscription;

  // Add this function to get the first available price
  const getFirstAvailablePrice = (): Price | null => {
    for (const product of products) {
      const monthlyPrice = product.prices.find(
        (price) => price.interval === 'month'
      );
      if (monthlyPrice) return monthlyPrice;
    }
    return null;
  };

  return (
    <main className="flex-grow bg-gray-100">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0 ">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <h1 className="text-3xl font-bold text-black mb-2 sm:mb-0">
              Trader Profile
            </h1>
            <span className="text-xs text-gray-600 italic">
              Last Updated:{' '}
              {maxCreatedAt ? format(maxCreatedAt, 'PPpp') : 'N/A'} U.S. MT
            </span>
          </div>

          {/* Filters Row */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
            <div className="flex items-center space-x-2">
              <FilterSelect
                items={items}
                uniqueItems={traderNames}
                placeholder={isLoadingTraders ? 'Loading traders...' : 'Trader'}
                onChange={setSelectedTraderName}
                disabled={isLoadingTraders}
                value={selectedTraderName}
                isSubscribed={isSubscribed}
              />
            </div>
            <div className="flex items-center space-x-2">
              {!isSubscribed && (
                <button
                  className="px-4 py-2 bg-blue-300 text-white rounded"
                  onClick={() => {
                    const price = getFirstAvailablePrice();
                    if (price) {
                      handleStripeCheckout(price);
                    } else {
                      console.error('No available price found');
                    }
                  }}
                  // disabled={!getFirstAvailablePrice() || !!priceIdLoading}
                  disabled
                >
                  {priceIdLoading
                    ? 'Loading...'
                    : 'Subscribe to see all traders (Coming Soon)'}
                </button>
              )}
            </div>
          </div>

          {/* Summary Numbers */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
            <SummaryCard
              title="Total Bets"
              icon={HandshakeIcon}
              value={filteredItems.length}
              isGain={null}
            />
            <SummaryCard
              title="Net Realized P/L"
              icon={CalculatorIcon}
              value={`$${totalRealizedGains.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}`}
              isGain={totalRealizedGains > 0}
            />
            <SummaryCard
              title="Net Unrealized P/L"
              icon={CalculatorIcon}
              value={`$${totalUnrealizedGains.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}`}
              isGain={totalUnrealizedGains > 0}
            />
          </div>

          {/* Summary Numbers */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
            <BarCard
              title="Bet Count by Month"
              icon={HandshakeIcon}
              chartConfig={chartConfig}
              chartData={chartData}
              valueKey="count"
            />
            <div className="block sm:hidden">
              <BarCard
                title="Invested Amount ($USD) by Month"
                icon={HandshakeIcon}
                chartConfig={chartConfig}
                chartData={chartData}
                valueKey="volume"
              />
            </div>
            <PieChartCard
              title="Total Realized Wins"
              icon={DollarSignIcon}
              pieChartData={realizedGainsPieChartData}
              pieChartConfig={pieChartConfigGains}
              isLoss={false}
            />
            <PieChartCard
              title="Total Unrealized Wins"
              icon={DollarSignIcon}
              pieChartData={unrealizedGainsPieChartData}
              pieChartConfig={pieChartConfigGains}
              isLoss={false}
            />
            <div className="hidden sm:block">
              <BarCard
                title="Invested Amount ($USD) by Month"
                icon={HandshakeIcon}
                chartConfig={chartConfig}
                chartData={chartData}
                valueKey="volume"
              />
            </div>
            <PieChartCard
              title="Total Realized Losses"
              icon={DollarSignIcon}
              pieChartData={realizedLossesPieChartData}
              pieChartConfig={pieChartConfigLosses}
              isLoss={true}
            />
            <PieChartCard
              title="Total Unrealized Losses"
              icon={DollarSignIcon}
              pieChartData={unrealizedLossesPieChartData}
              pieChartConfig={pieChartConfigLosses}
              isLoss={true}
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
