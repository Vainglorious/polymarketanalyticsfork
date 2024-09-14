'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { DollarSignIcon, CalculatorIcon, HandshakeIcon } from 'lucide-react';
import { DataTable } from './data-table';
import { columns } from './columns';
import { format, startOfMonth } from 'date-fns';
import { Tables } from '@/types_db';
import FilterSelect from './FilterSelect';
import SummaryCard from './SummaryCard';
import BarCard from './BarCard';
import PieChartCard from './PieChartCard';
import { ChartConfig } from './chart';

type Price = Tables<'prices'>;

export interface Item {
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

const getData = async (selectedQuestion: string | null) => {
  const res = await fetch('/api/user-markets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ question: selectedQuestion })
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

const getQuestions = async () => {
  const res = await fetch('/api/markets', { method: 'POST' });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  return data.data.map((item: { question_slug: string }) => item.question_slug);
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
        item.question_slug === selectedQuestion;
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
        fill: isLoss
          ? `hsl(var(--chart-loss-${(index % 5) + 1}))`
          : `hsl(var(--chart-gain-${(index % 5) + 1}))`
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

interface MarketsProps {
  subscription: SubscriptionWithProduct | null;
  products: ProductWithPrices[];
  handleStripeCheckout: (price: Price) => Promise<void>;
  priceIdLoading: string | undefined;
}

export function Markets({
  subscription,
  products,
  handleStripeCheckout,
  priceIdLoading
}: MarketsProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<string>(
    'presidential-election-winner-2024'
  );
  const [questionNames, setQuestionNames] = useState<string[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getData(selectedQuestion);
      setItems(data.data);
      console.log(data);
    };

    const fetchQuestions = async () => {
      try {
        const questionsData = await getQuestions();
        const uniqueQuestionNames = Array.from(
          new Set(questionsData as string[])
        );
        setQuestionNames(uniqueQuestionNames);

        // If "presidental-election-winner-2024" is not in the list, add it
        if (
          !uniqueQuestionNames.includes('presidential-election-winner-2024')
        ) {
          setQuestionNames((prev) => [
            ...prev,
            'presidential-election-winner-2024'
          ]);
        }

        // // If "All Questions" is not in the list, add it
        // if (!uniqueQuestionNames.includes('All Questions')) {
        //   setQuestionNames((prev) => [...prev, 'All Questions']);
        // }
      } catch (error) {
        console.error('Error fetching questions:', error);
      } finally {
        setIsLoadingQuestions(false);
      }
    };

    fetchData();
    fetchQuestions();
  }, [selectedQuestion]);

  const filteredItems = useFilteredItems(items, null, selectedQuestion);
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
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#1652F0' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
              <h1 className="text-3xl font-bold text-white mb-2 sm:mb-0">
                Market Scoreboard
                <p className="text-xl text-muted-foreground font-light my-4 text-white">
                  All bets placed with realized & unrealized gains/losses by
                  trader for every market on Polymarket.
                </p>
              </h1>
              <span className="text-xs text-gray-400 italic self-start">
                Updated Daily. Last Update:{' '}
                {maxCreatedAt ? format(maxCreatedAt, 'PPpp') : 'N/A'} U.S. MT
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            {/* Filters Row */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
              <div className="flex items-center space-x-2">
                <FilterSelect
                  items={items}
                  uniqueItems={questionNames}
                  placeholder={
                    isLoadingQuestions ? 'Loading questions...' : 'Question'
                  }
                  onChange={setSelectedQuestion}
                  disabled={isLoadingQuestions}
                  value={selectedQuestion}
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
                      : 'Subscribe to see all markets (Coming Soon)'}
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
      </div>
    </main>
  );
}

export default Markets;
