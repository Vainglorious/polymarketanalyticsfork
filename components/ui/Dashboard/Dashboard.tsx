'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { CalculatorIcon, Loader2 } from 'lucide-react';
import { DataTable } from './data-table';
import { columns } from './columns';
import { Tables } from '@/types_db';
import SummaryCard from './SummaryCard';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import SearchBar from './SearchBar';
import { format } from 'date-fns';
import EventTitleFilter from './EventTitleFilter';
import QuestionFilter from './QuestionFilter';
import { useRouter, useParams, useSearchParams } from 'next/navigation';

type Price = Tables<'prices'>;

export interface Item {
  trader: string;
  trader_name: string;
  event_title: string;
  question: string;
  question_slug: string;
  current_shares: number;
  current_value: number;
  invested_usd: number;
  realized_gain_usd: number;
  unrealized_gain_usd: number;
  realized_gain_pct: number;
  unrealized_gain_pct: number;
}

const DEFAULT_TRADER_ID = '0x9d84ce0306f8551e02efef1680475fc0f1dc1344';

const getData = async (selectedTraderId: string) => {
  const res = await fetch('/api/user-markets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ trader_id: selectedTraderId })
  });
  if (!res.ok) {
    throw new Error(`Network response was not ok: ${res.statusText}`);
  }
  const data = await res.json();
  return {
    data: data.data,
    trader_name: data.trader_name
  };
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

// Add this function to fetch the last updated date
const getLastUpdated = async () => {
  const res = await fetch('/api/last_updated', {
    method: 'GET',
    headers: {
      'Cache-Control': 'no-store'
    }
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

export function Dashboard({
  subscription,
  products,
  handleStripeCheckout,
  priceIdLoading,
  traderId,
  onTraderSelect,
  isHomePage
}: DashboardProps) {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Item[]>([]);
  const [selectedTraderName, setSelectedTraderName] = useState<string>('');
  const [selectedTraderId, setSelectedTraderId] = useState<string>(
    traderId || DEFAULT_TRADER_ID
  );
  const [traderNames, setTraderNames] = useState<
    Array<{ trader_name: string; trader_id: string }>
  >([]);
  const [isLoadingTraders, setIsLoadingTraders] = useState(true);
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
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
  const [openEventTitle, setOpenEventTitle] = useState(false);
  const [openQuestion, setOpenQuestion] = useState(false);
  const [initialTraderName, setInitialTraderName] =
    useState<string>('Loading...');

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

  // Add this effect to fetch the last updated date
  useEffect(() => {
    const fetchLastUpdated = async () => {
      try {
        const data = await getLastUpdated();
        if (data.data) {
          setLastUpdated(new Date(data.data));
        }
      } catch (error) {
        console.error('Error fetching last updated date:', error);
      }
    };

    fetchLastUpdated();
  }, []);

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoadingTraders(true);
      try {
        const tradersData = await getTraders('JustKen');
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
    const fetchData = async (id: string) => {
      setIsLoadingMarkets(true);
      try {
        const data = await getData(id);
        setItems(data.data || []);
        setSelectedTraderName(data.trader_name || initialTraderName);
        setSelectedTraderId(id);
      } catch (error) {
        console.error('Error fetching market data:', error);
        setItems([]);
      } finally {
        setIsLoadingMarkets(false);
      }
    };

    const idToFetch = traderId || DEFAULT_TRADER_ID;
    fetchData(idToFetch);
  }, [traderId, initialTraderName]);

  const filteredItems = useFilteredItems(
    items,
    selectedTraderName,
    selectedQuestion,
    selectedEventTitles
  );
  const {
    gains: realizedGainsBarChartData,
    losses: realizedLossesBarChartData
  } = useBarChartData(filteredItems, 'realized_gain_usd')();
  const {
    gains: unrealizedGainsBarChartData,
    losses: unrealizedLossesBarChartData
  } = useBarChartData(filteredItems, 'unrealized_gain_usd')();
  const { gains: totalGainsBarChartData, losses: totalLossesBarChartData } =
    useTotalGainsLossesBarChartData(filteredItems)();
  const totalRealizedGains = useTotalGains(filteredItems, 'realized_gain_usd');
  const totalUnrealizedGains = useTotalGains(
    filteredItems,
    'unrealized_gain_usd'
  );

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

  const handleTraderSelect = useCallback(
    (traderName: string, selectedTraderId: string) => {
      setSelectedTraderName(traderName);
      setSelectedTraderId(selectedTraderId);
      onTraderSelect(traderName, selectedTraderId);
    },
    [onTraderSelect]
  );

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

    if (traderId) {
      newSearchParams.set('trader', traderId);
    } else {
      newSearchParams.delete('trader');
    }

    const newUrl = isHomePage
      ? `/?${newSearchParams.toString()}`
      : `/trader/${traderId}?${newSearchParams.toString()}`;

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
                  onSelect={handleTraderSelect}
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
                    title="Overall PnL"
                    icon={CalculatorIcon}
                    value={`$${totalGains.toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}`}
                    isGain={totalGains > 0}
                  />
                  <SummaryCard
                    title="Realized PnL"
                    icon={CalculatorIcon}
                    value={`$${totalRealizedGains.toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}`}
                    isGain={totalRealizedGains > 0}
                  />
                  <SummaryCard
                    title="Unrealized PnL"
                    icon={CalculatorIcon}
                    value={`$${totalUnrealizedGains.toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}`}
                    isGain={totalUnrealizedGains > 0}
                  />
                </div>

                {/* Bar Charts */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-6">
                  <BarChartCard
                    title="Top 10 Net Profits"
                    data={totalGainsBarChartData}
                    isLoss={false}
                  />
                  <BarChartCard
                    title="Top 10 Net Realized Profits"
                    data={realizedGainsBarChartData}
                    isLoss={false}
                  />
                  <BarChartCard
                    title="Top 10 Net Unrealized Profits"
                    data={unrealizedGainsBarChartData}
                    isLoss={false}
                  />
                  <BarChartCard
                    title="Top 10 Net Losses"
                    data={totalLossesBarChartData}
                    isLoss={true}
                  />
                  <BarChartCard
                    title="Top 10 Net Realized Losses"
                    data={realizedLossesBarChartData}
                    isLoss={true}
                  />
                  <BarChartCard
                    title="Top 10 Net Unrealized Losses"
                    data={unrealizedLossesBarChartData}
                    isLoss={true}
                  />
                </div>

                {/* Data Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>All Trades</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DataTable columns={columns} data={filteredItems} />
                  </CardContent>
                </Card>
              </>
            )}
          </div>
          {/* <span className="text-xs text-gray-400 italic">
            Data updated hourly. Last updated:{' '}
            {lastUpdated ? format(lastUpdated, 'PPp') : 'N/A'} U.S. MT.
          </span> */}
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
