'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalculatorIcon, Loader2, DollarSign } from 'lucide-react';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { SortingState } from '@tanstack/react-table';
import { Tables } from '@/types_db';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '@/components/ui/Dashboard/Card';
import { DataTable } from '@/components/ui/Dashboard/DataTable';
import { TraderColumns } from '@/components/ui/Dashboard/Traders/TraderColumns';
import { ChartContainer } from '@/components/ui/Dashboard/Chart';
import SummaryCard from '@/components/ui/Dashboard/SummaryCard';
import SearchBar from '@/components/ui/Dashboard/SearchBar';
import EventTitleFilter from '@/components/ui/Dashboard/EventTitleFilter';
import QuestionFilter from '@/components/ui/Dashboard/QuestionFilter';
import PieChartCard from '@/components/ui/Dashboard/PieChartCard';
import { ChartConfig } from '@/components/ui/Dashboard/Chart';

type Price = Tables<'prices'>;

export interface Item {
  trader: string;
  trader_name: string;
  event_title: string;
  question: string;
  current_shares: number;
  current_value: number;
  invested_usd: number;
  realized_gain_usd: number;
  unrealized_gain_usd: number;
  overall_gain_usd: number;
}

const getData = async (selectedTraderId: string) => {
  console.log('getData called with selectedTraderId:', selectedTraderId);
  try {
    const res = await fetch('/api/user-markets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ trader_id: selectedTraderId })
    });
    console.log('API response status:', res.status);
    if (!res.ok) {
      throw new Error(`Network response was not ok: ${res.statusText}`);
    }
    const data = await res.json();
    console.log('API response data:', data);
    return {
      data: data.data,
      trader_name: data.trader_name
    };
  } catch (error) {
    console.error('Error in getData:', error);
    throw error;
  }
};

const getTraders = async (query: string) => {
  const res = await fetch('/api/traders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query })
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  console.log(data);
  return data.data.map((item: { trader_name: string; trader_id: string }) => ({
    trader_name: item.trader_name,
    trader_id: item.trader_id
  }));
};

const useFilteredItems = (
  items: Item[] | undefined,
  selectedTraderName: string | null,
  selectedQuestion: string | null,
  selectedEventTitles: string[]
) => {
  return useMemo(() => {
    if (!items) return [];
    return items.filter((item) => {
      const traderMatch =
        selectedTraderName === 'all' ||
        selectedTraderName === null ||
        item.trader_name === selectedTraderName;
      const questionMatch =
        selectedQuestion === 'all' ||
        selectedQuestion === null ||
        item.question === selectedQuestion;
      const eventTitleMatch =
        selectedEventTitles.length === 0 ||
        selectedEventTitles.includes(item.event_title);
      return traderMatch && questionMatch && eventTitleMatch;
    });
  }, [items, selectedTraderName, selectedQuestion, selectedEventTitles]);
};

const useBarChartData = (
  filteredItems: Item[],
  gainType: 'realized_gain_usd' | 'unrealized_gain_usd'
) => {
  return useCallback(() => {
    const netByEventTitle = filteredItems.reduce(
      (
        acc: Record<string, { value: number; event_title: string }>,
        item: Item
      ) => {
        if (item.event_title && item.event_title !== 'Unknown Event') {
          if (!acc[item.event_title]) {
            acc[item.event_title] = {
              value: 0,
              event_title: item.event_title
            };
          }
          acc[item.event_title].value += Number(item[gainType]);
        }
        return acc;
      },
      {} as Record<string, { value: number; event_title: string }>
    );

    const sortedData = Object.entries(netByEventTitle).sort(
      (a, b) => Math.abs(b[1].value) - Math.abs(a[1].value)
    );

    const gains = sortedData
      .filter(([_, { value }]) => value > 0)
      .slice(0, 10)
      .map(([event_title, { value }]) => ({
        event_title,
        value: Number(value.toFixed(2))
      }));

    const losses = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 10)
      .map(([event_title, { value }]) => ({
        event_title,
        value: Number(Math.abs(value).toFixed(2))
      }));

    return { gains, losses };
  }, [filteredItems, gainType]);
};

const useTotalGainsLossesBarChartData = (filteredItems: Item[]) => {
  return useCallback(() => {
    const netByEventTitle = filteredItems.reduce(
      (
        acc: Record<string, { value: number; event_title: string }>,
        item: Item
      ) => {
        if (item.event_title && item.event_title !== 'Unknown Event') {
          if (!acc[item.event_title]) {
            acc[item.event_title] = {
              value: 0,
              event_title: item.event_title
            };
          }
          // Sum both realized and unrealized gains/losses
          acc[item.event_title].value +=
            Number(item.realized_gain_usd) + Number(item.unrealized_gain_usd);
        }
        return acc;
      },
      {} as Record<string, { value: number; event_title: string }>
    );

    const sortedData = Object.entries(netByEventTitle).sort(
      (a, b) => Math.abs(b[1].value) - Math.abs(a[1].value)
    );

    const gains = sortedData
      .filter(([_, { value }]) => value > 0)
      .slice(0, 10)
      .map(([event_title, { value }]) => ({
        event_title,
        value: Number(value.toFixed(2))
      }));

    const losses = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 10)
      .map(([event_title, { value }]) => ({
        event_title,
        value: Number(Math.abs(value).toFixed(2))
      }));

    return { gains, losses };
  }, [filteredItems]);
};

const useTotalGains = (filteredItems: Item[], gainType: string) => {
  return useMemo(() => {
    return filteredItems.reduce(
      (acc: number, item: Item) => acc + Number(item[gainType as keyof Item]),
      0
    );
  }, [filteredItems, gainType]);
};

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
  traderId: string;
  onTraderSelect: (traderName: string, traderId: string) => void;
  isHomePage: boolean;
}

const pieChartConfigGains = {
  value: {
    label: 'Current Value'
  }
} satisfies ChartConfig;

const pieChartConfigShares = {
  value: {
    label: 'Current Shares'
  }
} satisfies ChartConfig;

const usePieData = (
  filteredItems: Item[],
  valueType: string,
  isLoss: boolean = false
) => {
  return useCallback(() => {
    const valuesByQuestion = filteredItems.reduce(
      (acc: Record<string, number>, item: Item) => {
        if (!acc[item.question]) {
          acc[item.question] = 0;
        }
        const value = item[valueType as keyof Item] as number;
        acc[item.question] += Math.abs(value);
        return acc;
      },
      {} as Record<string, number>
    );

    return Object.entries(valuesByQuestion)
      .filter(([_, value]) => value > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([question, value], index) => ({
        question,
        value,
        fill: `hsl(var(--chart-${isLoss ? 'loss' : 'gain'}-${(index % 5) + 1}))`
      }));
  }, [filteredItems, valueType, isLoss]);
};

export function TradersDashboard({
  subscription,
  products,
  handleStripeCheckout,
  priceIdLoading,
  traderId,
  onTraderSelect,
  isHomePage
}: DashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Item[]>([]);
  const [selectedTraderName, setSelectedTraderName] = useState<string>('');
  const [selectedTraderId, setSelectedTraderId] = useState<string>(traderId);
  const [traderNames, setTraderNames] = useState<
    Array<{ trader_name: string; trader_id: string }>
  >([]);
  const [isLoadingTraders, setIsLoadingTraders] = useState(true);
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEventTitles, setSelectedEventTitles] = useState<string[]>(
    () => {
      const eventsParam = searchParams.get('events');
      return eventsParam ? eventsParam.split(',') : [];
    }
  );
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(
    () => {
      return searchParams.get('question') || null;
    }
  );
  const [initialTraderName, setInitialTraderName] =
    useState<string>('Loading...');

  const [sorting, setSorting] = useState<SortingState>([
    { id: 'current_value', desc: true }
  ]);

  useEffect(() => {
    const fetchInitialTraderName = async () => {
      if (traderId) {
        try {
          const data = await getData(traderId);
          setInitialTraderName(data.trader_name || 'Unknown Trader');
        } catch (error) {
          console.error('Error fetching initial trader name:', error);
          setInitialTraderName('Unknown Trader');
        }
      }
    };

    fetchInitialTraderName();
  }, [traderId]);

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoadingTraders(true);
      try {
        const tradersData = await getTraders(
          'Trump Whale (Fredi9999, PrincessCaro, Theo4, Michie)'
        );
        setTraderNames(tradersData);
      } catch (error) {
        console.error('Error fetching initial trader data:', error);
      } finally {
        setIsLoadingTraders(false);
      }
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    console.log('Dashboard mounted. Initial traderId:', traderId);
    if (traderId) {
      fetchData(traderId);
    }
  }, []);

  useEffect(() => {
    if (traderId && traderId !== selectedTraderId) {
      setSelectedTraderId(traderId);
      fetchData(traderId);
    }
  }, [traderId]);

  const fetchData = async (id: string) => {
    console.log('Fetching data for trader:', id);
    setIsLoadingMarkets(true);
    try {
      const data = await getData(id);
      setItems(data.data || []);
      setSelectedTraderName(data.trader_name || 'Unknown Trader');
    } catch (error) {
      console.error('Error fetching market data:', error);
      setItems([]);
    } finally {
      setIsLoadingMarkets(false);
    }
  };

  const filteredItems = useFilteredItems(
    items,
    selectedTraderName,
    selectedQuestion,
    selectedEventTitles
  );
  const {} = useBarChartData(filteredItems, 'realized_gain_usd')();
  const {} = useBarChartData(filteredItems, 'unrealized_gain_usd')();
  const { gains: totalGainsBarChartData, losses: totalLossesBarChartData } =
    useTotalGainsLossesBarChartData(filteredItems)();
  const totalRealizedGains = useTotalGains(filteredItems, 'realized_gain_usd');
  const totalUnrealizedGains = useTotalGains(
    filteredItems,
    'unrealized_gain_usd'
  );

  const isSubscribed = !!subscription;

  const totalGains = totalRealizedGains + totalUnrealizedGains;

  const BarChartCard = ({
    title,
    data,
    isLoss
  }: {
    title: string;
    data: { event_title: string; value: number }[];
    isLoss: boolean;
  }) => {
    const wrapText = (text: string, maxWidth: number) => {
      const words = text.split(' ');
      const lines: string[] = [];
      let currentLine = '';

      words.forEach((word) => {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        if (testLine.length <= maxWidth) {
          currentLine = testLine;
        } else {
          lines.push(currentLine);
          currentLine = word;
        }
      });
      if (currentLine) {
        lines.push(currentLine);
      }
      return lines;
    };

    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{}}
            className="h-[400px] w-full overflow-x-auto"
          >
            <BarChart
              data={data}
              layout="vertical"
              margin={{
                top: 5,
                right: 50,
                left: 10,
                bottom: 5
              }}
            >
              <XAxis type="number" hide />
              <YAxis
                dataKey="event_title"
                type="category"
                width={170}
                tick={(props) => {
                  const { x, y, payload, index } = props;
                  const item = data[index];
                  const lines = wrapText(item.event_title, 30);
                  return (
                    <g transform={`translate(${x},${y})`}>
                      {lines.map((line, i) => (
                        <text
                          key={i}
                          x={-170}
                          y={i * 14}
                          dy={-10}
                          textAnchor="start"
                          fill="hsl(var(--foreground))"
                          fontSize={12}
                        >
                          {line}
                        </text>
                      ))}
                    </g>
                  );
                }}
              />
              <Bar
                dataKey="value"
                fill={
                  isLoss ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'
                }
                radius={[0, 4, 4, 0]}
                label={{
                  position: 'right',
                  fill: 'hsl(var(--foreground))',
                  fontSize: 10,
                  formatter: (value: number) =>
                    `$${Math.round(value).toLocaleString()}`
                }}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    );
  };
  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (query.length >= 3) {
      setIsLoadingTraders(true);
      try {
        const tradersData = await getTraders(query);
        setTraderNames(tradersData);
      } catch (error) {
        console.error('Error fetching traders:', error);
      } finally {
        setIsLoadingTraders(false);
      }
    } else {
      setTraderNames([]);
    }
  }, []);

  const handleTraderFilterSelect = (
    traderName: string,
    selectedTraderId: string
  ) => {
    onTraderSelect(traderName, selectedTraderId);
  };

  // Add these functions to get unique event titles and questions
  const getUniqueEventTitles = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.event_title))).sort();
  }, [items]);

  const getUniqueQuestions = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.question))).sort();
  }, [items]);

  const updateUrlParams = useCallback(() => {
    const newSearchParams = new URLSearchParams(searchParams);

    if (selectedEventTitles.length > 0) {
      newSearchParams.set('events', selectedEventTitles.join(','));
    } else {
      newSearchParams.delete('events');
    }

    if (selectedQuestion) {
      newSearchParams.set('question', selectedQuestion);
    } else {
      newSearchParams.delete('question');
    }

    if (traderId && traderId !== '0x1f2dd6d473f3e824cd2f8a89d9c69fb96f6ad0cf') {
      newSearchParams.set('trader', traderId);
    } else {
      newSearchParams.delete('trader');
    }

    const newUrl = isHomePage
      ? `${newSearchParams.toString() ? `/?${newSearchParams.toString()}` : '/'}`
      : `/trader/${traderId}${
          newSearchParams.toString() ? `?${newSearchParams.toString()}` : ''
        }`;

    router.push(newUrl, { scroll: false });
  }, [
    selectedEventTitles,
    selectedQuestion,
    traderId,
    router,
    searchParams,
    isHomePage
  ]);

  useEffect(() => {
    updateUrlParams();
  }, [selectedEventTitles, selectedQuestion, traderId, updateUrlParams]);

  const handleEventTitleSelect = (eventTitles: string[]) => {
    setSelectedEventTitles(eventTitles);
  };

  const handleQuestionSelect = (question: string | null) => {
    setSelectedQuestion(question);
  };

  const currentValuePieChartData = usePieData(
    filteredItems,
    'current_value',
    false
  )();

  const currentSharesPieChartData = usePieData(
    filteredItems,
    'current_shares',
    false
  )();

  return (
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#1652F0' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6">
              <div className="flex flex-col">
                <h1 className="text-3xl font-bold text-white mb-2 sm:mb-0">
                  Trader Performance
                </h1>
                <p className="text-xl text-muted-foreground font-light my-4 text-white">
                  Complete trade history with realized & unrealized gains/losses
                  for every trader on Polymarket.
                </p>
                <p className="text-xs text-white italic mt-4">
                  <a
                    href="https://goldsky.com"
                    className="text-white"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Powered by{' '}
                    <img
                      src="https://goldsky.com/images/favicon.svg"
                      className="h-4 w-4 inline-block"
                      alt="Goldsky"
                    />{' '}
                    Goldsky
                  </a>
                  .
                </p>{' '}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow bg-gray-100">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            {/* Filters Row */}
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mb-6">
              <div className="flex items-center space-x-2">
                <SearchBar
                  onSearch={handleSearch}
                  onSelect={handleTraderFilterSelect}
                  isLoading={isLoadingTraders}
                  traders={traderNames}
                  isSubscribed={true}
                  selectedTraderName={selectedTraderName || initialTraderName}
                  isHomePage={isHomePage}
                />
              </div>

              <div className="flex items-center space-x-2 col-span-2">
                <a
                  href={`https://polymarket.com/profile/${selectedTraderId}`}
                  className="px-4 py-2 text-white rounded flex items-center"
                  style={{ backgroundColor: '#1652F0' }}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="/polymarket.svg"
                    alt="Polymarket"
                    className="h-6 w-6 mr-2"
                  />
                  View on Polymarket
                </a>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
                <p className="text-sm font-bold text-black flex items-center justify-start sm:justify-center mb-2 sm:mb-0">
                  Popular:
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`/?trader=0x1f2dd6d473f3e824cd2f8a89d9c69fb96f6ad0cf`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    Trump Whale
                  </a>
                  <a
                    href={`/?trader=0x9d84ce0306f8551e02efef1680475fc0f1dc1344`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    JustKen
                  </a>
                  <a
                    href={`/?trader=0x3cf3e8d5427aed066a7a5926980600f6c3cf87b3`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    50-Pence
                  </a>
                  <a
                    href={`/?trader=0x59ce25a63a7b4f3d03f25976f9cb3b2625f5cc34`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    Redegen
                  </a>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <div>
                <EventTitleFilter
                  eventTitles={getUniqueEventTitles}
                  selectedEventTitles={selectedEventTitles}
                  onSelect={handleEventTitleSelect}
                />
              </div>
              <div>
                <QuestionFilter
                  questions={getUniqueQuestions}
                  selectedQuestion={selectedQuestion}
                  onSelect={handleQuestionSelect}
                />
              </div>
            </div>
            {isLoadingMarkets ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-32 w-32 animate-spin text-blue-500" />
              </div>
            ) : (
              <>
                {/* Summary Numbers */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
                  <SummaryCard
                    title="Total Current Value"
                    icon={DollarSign}
                    value={`$${Math.round(
                      filteredItems.reduce((sum, item) => {
                        const value = parseFloat(
                          (item.current_value ?? 0).toString()
                        );
                        return sum + (isNaN(value) ? 0 : value);
                      }, 0)
                    ).toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}`}
                  />
                  <SummaryCard
                    title="Total Current Shares"
                    icon={CalculatorIcon}
                    value={Math.round(
                      filteredItems.reduce((sum, item) => {
                        const shares = parseFloat(
                          (item.current_shares ?? 0).toString()
                        );
                        return sum + (isNaN(shares) ? 0 : shares);
                      }, 0)
                    ).toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}
                  />
                  <SummaryCard
                    title="Overall PnL"
                    icon={DollarSign}
                    value={`$${totalGains.toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}`}
                    isGain={totalGains > 0}
                  />
                </div>

                {/* Add Realized Gains Pie Chart */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                  <PieChartCard
                    title="Current Value by Position"
                    icon={DollarSign}
                    pieChartData={currentValuePieChartData}
                    pieChartConfig={pieChartConfigGains}
                    isLoss={false}
                  />
                  <PieChartCard
                    title="Current Shares by Position"
                    icon={CalculatorIcon}
                    pieChartData={currentSharesPieChartData}
                    pieChartConfig={pieChartConfigShares}
                    isLoss={false}
                  />
                </div>

                {/* Bar Charts */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
                  <BarChartCard
                    title="Top 10 Net Profits"
                    data={totalGainsBarChartData}
                    isLoss={false}
                  />
                  <BarChartCard
                    title="Top 10 Net Losses"
                    data={totalLossesBarChartData}
                    isLoss={true}
                  />
                </div>

                {/* Data Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>All Trades</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DataTable
                      columns={TraderColumns}
                      data={filteredItems}
                      sorting={sorting}
                      onSortingChange={setSorting}
                    />
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default TradersDashboard;
