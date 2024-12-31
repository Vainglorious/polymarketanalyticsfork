'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalculatorIcon, Loader2, DollarSign } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { Tables } from '@/types_db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/Dashboard/Charts/DataTable';
import { TraderColumns } from '@/components/ui/Dashboard/Pages/Traders/TraderColumns';
import SummaryCard from '@/components/ui/Dashboard/Charts/SummaryCard';
import SearchBar from '@/components/ui/Dashboard/Filters/SearchBar';
import EventTitleFilter from '@/components/ui/Dashboard/Filters/EventTitleFilter';
import QuestionFilter from '@/components/ui/Dashboard/Filters/QuestionFilter';
import PieChartCard from '@/components/ui/Dashboard/Charts/PieChartCard';
import { ChartConfig } from '@/components/ui/Chart';
import { BarChartCard } from '@/components/ui/Dashboard/Charts/BarChartCard';
import { Citations } from '@/components/ui/Dashboard/Common/Citations';
import { LineChartCard } from '@/components/ui/Dashboard/Charts/LineChartCard';

type Price = Tables<'prices'>;

export interface Item {
  trader: string;
  trader_name: string;
  event_id: string;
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
  try {
    const res = await fetch('/api/traders-positions', {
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
  return data.data.map((item: { trader_name: string; trader_id: string }) => ({
    trader_name: item.trader_name,
    trader_id: item.trader_id
  }));
};

const useFilteredItems = (
  items: Item[] | undefined,
  selectedTraderName: string | null,
  selectedQuestions: string[],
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
        selectedQuestions.length === 0 ||
        selectedQuestions.includes(item.question);
      const eventTitleMatch =
        selectedEventTitles.length === 0 ||
        selectedEventTitles.includes(item.event_title);
      return traderMatch && questionMatch && eventTitleMatch;
    });
  }, [items, selectedTraderName, selectedQuestions, selectedEventTitles]);
};

const useBarChartData = (
  filteredItems: Item[],
  gainType: 'realized_gain_usd' | 'unrealized_gain_usd'
) => {
  return useCallback(() => {
    const netByEventTitle = filteredItems.reduce(
      (
        acc: Record<
          string,
          { value: number; event_title: string; event_id: string }
        >,
        item: Item
      ) => {
        if (item.event_title && item.event_title !== 'Unknown Event') {
          if (!acc[item.event_title]) {
            acc[item.event_title] = {
              value: 0,
              event_title: item.event_title,
              event_id: item.event_id
            };
          }
          acc[item.event_title].value += Number(item[gainType]);
        }
        return acc;
      },
      {} as Record<
        string,
        { value: number; event_title: string; event_id: string }
      >
    );

    const sortedData = Object.entries(netByEventTitle).sort(
      (a, b) => Math.abs(b[1].value) - Math.abs(a[1].value)
    );

    const gains = sortedData
      .filter(([_, { value }]) => value > 0)
      .slice(0, 10)
      .map(([event_title, { value, event_id }]) => ({
        event_title,
        value: Number(value.toFixed(2)),
        event_id
      }));

    const losses = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 10)
      .map(([event_title, { value, event_id }]) => ({
        event_title,
        value: Number(Math.abs(value).toFixed(2)),
        event_id
      }));

    return { gains, losses };
  }, [filteredItems, gainType]);
};

const useTotalGainsLossesBarChartData = (filteredItems: Item[]) => {
  return useCallback(() => {
    const netByEventTitle = filteredItems.reduce(
      (
        acc: Record<
          string,
          { value: number; event_title: string; event_id: string }
        >,
        item: Item
      ) => {
        if (item.event_title && item.event_title !== 'Unknown Event') {
          if (!acc[item.event_title]) {
            acc[item.event_title] = {
              value: 0,
              event_title: item.event_title,
              event_id: item.event_id
            };
          }
          // Sum both realized and unrealized gains/losses
          acc[item.event_title].value +=
            Number(item.realized_gain_usd) + Number(item.unrealized_gain_usd);
        }
        return acc;
      },
      {} as Record<
        string,
        { value: number; event_title: string; event_id: string }
      >
    );

    const sortedData = Object.entries(netByEventTitle).sort(
      (a, b) => Math.abs(b[1].value) - Math.abs(a[1].value)
    );

    const gains = sortedData
      .filter(([_, { value }]) => value > 0)
      .slice(0, 10)
      .map(([event_title, { value, event_id }]) => ({
        event_title,
        value: Number(value.toFixed(2)),
        event_id
      }));

    const losses = sortedData
      .filter(([_, { value }]) => value < 0)
      .slice(0, 10)
      .map(([event_title, { value, event_id }]) => ({
        event_title,
        value: Number(Math.abs(value).toFixed(2)),
        event_id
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

const getPolymarketPnL = async (address: string) => {
  try {
    const res = await fetch(`/api/polymarket-pnl?address=${address}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache'
      }
    });
    if (!res.ok) {
      throw new Error(`Network response was not ok: ${res.statusText}`);
    }
    const data = await res.json();
    return data.amount;
  } catch (error) {
    console.error('Error fetching Polymarket PnL:', error);
    return null;
  }
};

const getPolymarketValue = async (address: string) => {
  try {
    const res = await fetch(`/api/polymarket-value?address=${address}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache'
      }
    });
    if (!res.ok) {
      throw new Error(`Network response was not ok: ${res.statusText}`);
    }
    const data = await res.json();
    return data.amount;
  } catch (error) {
    console.error('Error fetching Polymarket value:', error);
    return null;
  }
};

interface PnLDataPoint {
  dt: string;
  daily_pnl_usd: number;
}

const getTraderPnLHistory = async (traderId: string) => {
  try {
    const res = await fetch('/api/trader-pnl-history', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ trader_id: traderId })
    });
    if (!res.ok) {
      throw new Error(`Network response was not ok: ${res.statusText}`);
    }
    const data = await res.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching PnL history:', error);
    return [];
  }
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
  const [selectedQuestion, setSelectedQuestion] = useState<string[]>(() => {
    const questionParam = searchParams.get('question');
    return questionParam ? questionParam.split(',') : [];
  });
  const [initialTraderName, setInitialTraderName] =
    useState<string>('Loading...');

  const [tradersSorting, setTradersSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);

  const [polymarketPnL, setPolymarketPnL] = useState<number | null>(null);
  const [polymarketValue, setPolymarketValue] = useState<number | null>(null);
  const [pnlHistory, setPnlHistory] = useState<PnLDataPoint[]>([]);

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
        const tradersData = await getTraders('Car');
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

  useEffect(() => {
    return () => {
      setPolymarketPnL(null);
      setPolymarketValue(null);
    };
  }, [traderId]);

  const fetchData = async (id: string) => {
    console.log('Fetching data for trader:', id);
    setIsLoadingMarkets(true);
    try {
      const [data, pnl, value, history] = await Promise.all([
        getData(id),
        getPolymarketPnL(id),
        getPolymarketValue(id),
        getTraderPnLHistory(id)
      ]);

      setItems(data.data || []);
      setSelectedTraderName(data.trader_name || 'Unknown Trader');
      setPolymarketPnL(pnl);
      setPolymarketValue(value);
      setPnlHistory(history);
    } catch (error) {
      console.error('Error fetching data:', error);
      setItems([]);
      setPolymarketPnL(null);
      setPolymarketValue(null);
      setPnlHistory([]);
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
    if (selectedEventTitles.length === 0) {
      // If no events selected, return all unique questions
      return Array.from(new Set(items.map((item) => item.question))).sort();
    }
    // Filter questions to only those from selected events
    return Array.from(
      new Set(
        items
          .filter((item) => selectedEventTitles.includes(item.event_title))
          .map((item) => item.question)
      )
    ).sort();
  }, [items, selectedEventTitles]);

  // When an event is selected, we should reset the selected question if it's no longer valid
  useEffect(() => {
    if (selectedQuestion.length > 0) {
      const validQuestions = getUniqueQuestions;
      const invalidQuestions = selectedQuestion.filter(
        (question) => !validQuestions.includes(question)
      );
      if (invalidQuestions.length > 0) {
        setSelectedQuestion(invalidQuestions);
      }
    }
  }, [selectedEventTitles, getUniqueQuestions, selectedQuestion]);

  const updateUrlParams = useCallback(() => {
    const newSearchParams = new URLSearchParams(searchParams);

    if (selectedEventTitles.length > 0) {
      newSearchParams.set('events', selectedEventTitles.join(','));
    } else {
      newSearchParams.delete('events');
    }

    if (selectedQuestion.length > 0) {
      newSearchParams.set('question', selectedQuestion.join(','));
    } else {
      newSearchParams.delete('question');
    }

    if (traderId && traderId !== '0x7c3db723f1d4d8cb9c550095203b686cb11e5c6b') {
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

  const handleQuestionSelect = (questions: string[]) => {
    setSelectedQuestion(questions);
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
              </div>
            </div>
          </div>
        </div>
      </div>

      <Citations />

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
                    href={`/?trader=0x7c3db723f1d4d8cb9c550095203b686cb11e5c6b`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    Car
                  </a>
                  <a
                    href={`/?trader=0x9d84ce0306f8551e02efef1680475fc0f1dc1344`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    JustPunched
                  </a>
                  <a
                    href={`/?trader=0x3cf3e8d5427aed066a7a5926980600f6c3cf87b3`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    Rueben
                  </a>
                  <a
                    href={`/?trader=0x44c1dfe43260c94ed4f1d00de2e1f80fb113ebc1`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    aenews
                  </a>
                  <a
                    href={`/?trader=0x5bffcf561bcae83af680ad600cb99f1184d6ffbe`}
                    className="inline-block px-4 py-2 text-white rounded text-sm font-light whitespace-nowrap"
                    style={{ backgroundColor: '#1d2b39' }}
                    rel="noopener noreferrer"
                  >
                    YatSen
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
                  selectedQuestions={selectedQuestion}
                  onSelect={handleQuestionSelect}
                />
              </div>
            </div>
            {isLoadingMarkets ? (
              <>
                <div className="flex justify-center items-center">
                  <Loader2 className="h-32 w-32 animate-spin text-blue-500" />
                </div>
                <div className="flex justify-center items-center">
                  <p className="text-md text-muted-foreground font-light my-4 text-black italic">
                    Chill for ~10 seconds...
                  </p>
                </div>
              </>
            ) : (
              <>
                {/* Summary Numbers */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
                  <div className="relative">
                    <SummaryCard
                      title="Overall PnL"
                      icon={DollarSign}
                      value={`$${totalGains.toLocaleString(undefined, {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      })}`}
                      isGain={totalGains > 0}
                    />
                    {polymarketPnL !== null && (
                      <div className="mt-2 text-sm text-muted-foreground">
                        <span className="text-muted-foreground italic text-xs">
                          Official Polymarket PnL: $
                          {Math.round(polymarketPnL).toLocaleString()}
                        </span>
                        {polymarketPnL !== 0 && (
                          <span className="ml-2 text-xs text-muted-foreground italic">
                            (
                            {((totalGains / polymarketPnL - 1) * 100).toFixed(
                              1
                            )}
                            % diff)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="relative">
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
                    {polymarketValue !== null && (
                      <div className="mt-2 text-sm text-muted-foreground">
                        <span className="text-muted-foreground italic text-xs">
                          Official Polymarket Value: $
                          {Math.round(polymarketValue).toLocaleString()}
                        </span>
                        {polymarketValue !== 0 && (
                          <span className="ml-2 text-xs text-muted-foreground italic">
                            (
                            {(
                              (filteredItems.reduce(
                                (sum, item) =>
                                  sum +
                                  (parseFloat(
                                    (item.current_value ?? 0).toString()
                                  ) || 0),
                                0
                              ) /
                                polymarketValue -
                                1) *
                              100
                            ).toFixed(1)}
                            % diff)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="relative">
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
                    <div className="mt-2 text-sm text-muted-foreground invisible">
                      <span className="text-muted-foreground italic text-xs">
                        Placeholder for alignment
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pie Charts */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                  {/* PnL History Chart */}
                  <div className="col-span-2 mb-6">
                    <LineChartCard
                      title="Historical PnL"
                      subtitle="Estimated profit and loss by day over time"
                      data={pnlHistory}
                    />
                  </div>
                </div>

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
                    title="Top 10 Wins"
                    subtitle="Largest total realized and unrealized gains by market"
                    data={totalGainsBarChartData}
                    isLoss={false}
                    selectedTraderName={selectedTraderName}
                  />
                  <BarChartCard
                    title="Top 10 Losses"
                    subtitle="Largest total realized and unrealized losses by market"
                    data={totalLossesBarChartData}
                    isLoss={true}
                    selectedTraderName={selectedTraderName}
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
                      sorting={tradersSorting}
                      onSortingChange={setTradersSorting}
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
