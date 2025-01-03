'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { CalculatorIcon, Loader2, DollarSign } from 'lucide-react';
import { SortingState } from '@tanstack/react-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DetailColumns } from './DetailColumns';
import SummaryCard from '@/components/ui/Charts/SummaryCard';
import EventTitleFilter from '@/components/ui/Filters/EventTitleFilter';
import QuestionFilter from '@/components/ui/Filters/QuestionFilter';
import PieChartCard from '@/components/ui/Charts/PieChartCard';
import { ChartConfig } from '@/components/ui/Chart';
import { BarChartCard } from '@/components/ui/Charts/BarChartCard';
import { LineChartCard } from '@/components/ui/Charts/LineChartCard';
import { Item, PnLDataPoint } from '@/lib/utils';

interface Props {
  traderId: string;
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

const Detail = ({ traderId }: Props) => {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Item[]>([]);
  const [selectedTraderName, setSelectedTraderName] = useState<string>('');
  const [isLoadingMarkets, setIsLoadingMarkets] = useState(true);
  const [isLoadingPnL, setIsLoadingPnL] = useState(true);
  const [isLoadingValue, setIsLoadingValue] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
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

  const [tradersSorting, setTradersSorting] = useState<SortingState>([
    { id: 'overall_gain_usd', desc: true }
  ]);

  const [polymarketPnL, setPolymarketPnL] = useState<number | null>(null);
  const [polymarketValue, setPolymarketValue] = useState<number | null>(null);
  const [pnlHistory, setPnlHistory] = useState<PnLDataPoint[]>([]);

  const getUniqueEventTitles = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.event_title))).sort();
  }, [items]);

  const getUniqueQuestions = useMemo(() => {
    if (selectedEventTitles.length === 0) {
      return Array.from(new Set(items.map((item) => item.question))).sort();
    }
    return Array.from(
      new Set(
        items
          .filter((item) => selectedEventTitles.includes(item.event_title))
          .map((item) => item.question)
      )
    ).sort();
  }, [items, selectedEventTitles]);

  const handleEventTitleSelect = (eventTitles: string[]) => {
    setSelectedEventTitles(eventTitles);
  };

  const handleQuestionSelect = (questions: string[]) => {
    setSelectedQuestion(questions);
  };

  const filteredItems = useFilteredItems(
    items,
    selectedQuestion,
    selectedEventTitles
  );

  const { gains: totalGainsBarChartData, losses: totalLossesBarChartData } =
    useTotalGainsLossesBarChartData(filteredItems)();

  const totalRealizedGains = useTotalGains(filteredItems, 'realized_gain_usd');
  const totalUnrealizedGains = useTotalGains(
    filteredItems,
    'unrealized_gain_usd'
  );

  const totalGains = totalRealizedGains + totalUnrealizedGains;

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

  useEffect(() => {
    const fetchTraderName = async () => {
      try {
        const response = await fetch(`/api/traders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ trader_id: traderId })
        });
        const data = await response.json();
        setSelectedTraderName(data.trader_name || traderId);
      } catch (error) {
        console.error('Error fetching trader name:', error);
        setSelectedTraderName(traderId);
      }
    };

    const fetchPositions = async () => {
      try {
        setIsLoadingMarkets(true);
        const response = await fetch(`/api/traders-positions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ trader_id: traderId })
        });
        const data = await response.json();
        setItems(data.data || []);
      } catch (error) {
        console.error('Error fetching positions:', error);
        setItems([]);
      } finally {
        setIsLoadingMarkets(false);
      }
    };

    const fetchPnL = async () => {
      try {
        setIsLoadingPnL(true);
        const response = await fetch(`/api/polymarket-pnl?address=${traderId}`);
        const data = await response.json();
        setPolymarketPnL(data.amount);
      } catch (error) {
        console.error('Error fetching PnL:', error);
        setPolymarketPnL(null);
      } finally {
        setIsLoadingPnL(false);
      }
    };

    const fetchValue = async () => {
      try {
        setIsLoadingValue(true);
        const response = await fetch(
          `/api/polymarket-value?address=${traderId}`
        );
        const data = await response.json();
        setPolymarketValue(data.amount);
      } catch (error) {
        console.error('Error fetching value:', error);
        setPolymarketValue(null);
      } finally {
        setIsLoadingValue(false);
      }
    };

    const fetchHistory = async () => {
      try {
        setIsLoadingHistory(true);
        const response = await fetch('/api/trader-pnl-history', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ trader_id: traderId })
        });
        const data = await response.json();
        setPnlHistory(data.data || []);
      } catch (error) {
        console.error('Error fetching history:', error);
        setPnlHistory([]);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    if (traderId) {
      fetchTraderName();
      fetchPositions();
      fetchPnL();
      fetchValue();
      fetchHistory();
    }
  }, [traderId]);

  return (
    <main>
      <div className="flex-grow" style={{ backgroundColor: '#060759' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 pb-1 sm:px-0 ">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 mb-2">
              <div className="col-span-1 sm:col-span-8">
                <h1 className="text-4xl font-display text-[#e5e5e5] mb-2">
                  {selectedTraderName}
                </h1>
              </div>
              <div className="col-span-1 sm:col-span-4 flex sm:justify-end items-start">
                <a
                  href={`https://polymarket.com/profile/${traderId}`}
                  className="px-4 py-2 text-[#e5e5e5] flex items-center whitespace-nowrap"
                  style={{
                    backgroundColor: '#1652F0',
                    border: '1px solid #e5e5e5'
                  }}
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
          </div>
        </div>
      </div>

      <div className="flex-grow bg-[#e5e5e5]">
        <div className="max-w-7xl mx-auto py-0 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 ">
            {/* Filters Row */}
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mb-6">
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

            {/* Summary Numbers */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
              <div className="relative">
                {isLoadingMarkets || isLoadingPnL ? (
                  <div className="flex justify-center items-center h-32">
                    <Loader2 className="h-8 w-8 animate-spin text-[#060759]" />
                  </div>
                ) : (
                  <SummaryCard
                    title="Overall PnL"
                    icon={DollarSign}
                    value={`$${totalGains.toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}`}
                    isGain={totalGains > 0}
                  />
                )}
                {polymarketPnL !== null && !isLoadingPnL && (
                  <div className="mt-2 text-sm text-[#060759]">
                    <span className="text-[#060759] italic text-xs">
                      Official Polymarket PnL: $
                      {Math.round(polymarketPnL).toLocaleString()}
                    </span>
                    {polymarketPnL !== 0 && (
                      <span className="ml-2 text-xs text-[#060759] italic">
                        ({((totalGains / polymarketPnL - 1) * 100).toFixed(1)}%
                        diff)
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="relative">
                {isLoadingMarkets || isLoadingValue ? (
                  <div className="flex justify-center items-center h-32">
                    <Loader2 className="h-8 w-8 animate-spin text-[#060759]" />
                  </div>
                ) : (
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
                )}
                {polymarketValue !== null && !isLoadingValue && (
                  <div className="mt-2 text-sm text-[#060759]">
                    <span className="text-[#060759] italic text-xs">
                      Official Polymarket Value: $
                      {Math.round(polymarketValue).toLocaleString()}
                    </span>
                    {polymarketValue !== 0 && (
                      <span className="ml-2 text-xs text-[#060759] italic">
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
                {isLoadingMarkets ? (
                  <div className="flex justify-center items-center h-32">
                    <Loader2 className="h-8 w-8 animate-spin text-[#060759]" />
                  </div>
                ) : (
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
                )}
                <div className="mt-2 text-sm text-[#060759] invisible">
                  <span className="text-[#060759] italic text-xs">
                    Placeholder for alignment
                  </span>
                </div>
              </div>
            </div>

            {/* PnL History Chart */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="col-span-2 mb-6">
                {isLoadingHistory ? (
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-[#060759]" />
                    <span className="text-[#060759] text-sm italic ml-1">
                      Calculating Historical PnL...
                    </span>
                  </div>
                ) : (
                  <LineChartCard
                    title="Historical PnL"
                    subtitle="Estimated profit and loss by day over time"
                    data={pnlHistory}
                    selectedTraderName={selectedTraderName}
                  />
                )}
              </div>
            </div>

            {/* Pie Charts */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
              {isLoadingMarkets ? (
                <>
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-[#060759]" />
                  </div>
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-[#060759]" />
                  </div>
                </>
              ) : (
                <>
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
                </>
              )}
            </div>

            {/* Bar Charts */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 mb-6">
              {isLoadingMarkets ? (
                <>
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-[#060759]" />
                  </div>
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-[#060759]" />
                  </div>
                </>
              ) : (
                <>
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
                </>
              )}
            </div>

            {/* Data Table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#060759]">All Trades</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingMarkets ? (
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-[#060759]" />
                  </div>
                ) : (
                  <DataTable
                    columns={DetailColumns}
                    data={filteredItems}
                    sorting={tradersSorting}
                    onSortingChange={setTradersSorting}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
};

const useFilteredItems = (
  items: Item[] | undefined,
  selectedQuestions: string[],
  selectedEventTitles: string[]
) => {
  return useMemo(() => {
    if (!items) return [];
    return items.filter((item) => {
      const questionMatch =
        selectedQuestions.length === 0 ||
        selectedQuestions.includes(item.question);
      const eventTitleMatch =
        selectedEventTitles.length === 0 ||
        selectedEventTitles.includes(item.event_title);
      return questionMatch && eventTitleMatch;
    });
  }, [items, selectedQuestions, selectedEventTitles]);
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

const useTotalGains = (filteredItems: Item[], gainType: keyof Item) => {
  return useMemo(() => {
    return filteredItems.reduce(
      (acc: number, item: Item) => acc + Number(item[gainType] || 0),
      0
    );
  }, [filteredItems, gainType]);
};

const usePieData = (
  filteredItems: Item[],
  valueType: keyof Item,
  isLoss: boolean = false
) => {
  return useCallback(() => {
    const valuesByQuestion = filteredItems.reduce(
      (acc: Record<string, number>, item: Item) => {
        if (!acc[item.question]) {
          acc[item.question] = 0;
        }
        const value = Number(item[valueType] || 0);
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

export default Detail;
