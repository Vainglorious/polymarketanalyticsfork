'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { SortingState, ExpandedState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/Charts/DataTable';
import { DashboardColumns } from '@/components/ui/CombinedMarkets/DashboardColumns';
import StatusFilter from '@/components/ui/CombinedMarkets/StatusFilter';
import SourceFilter from '@/components/ui/CombinedMarkets/SourceFilter';
import TagsInput from '@/components/ui/Search/TagsInput';
import { useRouter, useSearchParams } from 'next/navigation';
import { usePolymarketData } from '@/context/DataContext';
import { Loader2, FilterX, Maximize, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { usePrivy } from '@privy-io/react-auth';
import { Button } from '@/components/ui/button';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
  LineChart,
  Line,
  CartesianGrid,
  Legend
} from 'recharts';
import Image from 'next/image';

interface CombinedMarketData {
  event_id: string;
  market_id: string;
  event_title: string;
  market_title: string;
  event_start_date: string;
  event_end_date: string;
  market_status: string;
  outcome_1_title: string;
  outcome_2_title: string;
  outcome_1_price: number;
  outcome_2_price: number;
  event_tags: string[];
  event_icon: string;
  event_slug: string;
  source: string;
  market_volume: number;
  market_open_interest: number;
}

// Interface for individual price points from the new API (Restored)
interface FeaturedPricePoint {
  dttm: string; // ISO string
  price: number;
  outcomeName: string;
  source: string;
  market: string;
}

// Type for the structured response from the new API (Restored)
// Record<marketTitle, PricePoint[]>
// e.g. { "NBA Champion..." : [PricePoint, PricePoint], ... }
type FeaturedMarketPricesResponse = Record<string, FeaturedPricePoint[]>;

// Define the fixed list of featured market titles (must match API) (Restored)
const FEATURED_MARKET_TITLES = [
  'NBA Champion in 2025',
  'US Recession in 2025',
  'How High Bitcoin in 2025'
];

// Simple currency formatting function (replace with your actual one if available) (Restored)
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

// Custom Tick Component for Y-Axis Logos
const CustomYAxisTick = (props: any) => {
  const { x, y, payload } = props;
  const logoSize = 20;
  const adjustedX = 2; // Further reduced X position to minimize space

  let logoSrc = '';
  let logoWidth = logoSize;
  if (payload.value === 'Polymarket') {
    logoSrc = '/polymarket-logo-5.png';
    logoWidth = logoSize * 4; // Wider Polymarket logo
  } else if (payload.value === 'Kalshi') {
    logoSrc = '/kalshi.svg';
    logoWidth = logoSize * 2; // Kalshi logo aspect ratio
  }

  if (logoSrc) {
    return (
      <g transform={`translate(${adjustedX},${y - logoSize / 2})`}>
        <image href={logoSrc} height={logoSize} width={logoWidth} />
      </g>
    );
  }

  return null;
};

// Custom Legend for Line styles
const CustomizedLegend = (props: any) => {
  const { payload } = props;

  // If there's no payload or it's empty, return null
  if (!payload || payload.length === 0) {
    return null;
  }

  // Ensure the legend displays something even if grouping fails
  let hasGroupedItems = false;

  // Group legend items by source
  const polymarketEntries = payload.filter(
    (entry: any) =>
      entry.dataKey &&
      entry.dataKey.toString().toLowerCase().includes('polymarket')
  );

  const kalshiEntries = payload.filter(
    (entry: any) =>
      entry.dataKey && entry.dataKey.toString().toLowerCase().includes('kalshi')
  );

  hasGroupedItems = polymarketEntries.length > 0 || kalshiEntries.length > 0;

  // If we couldn't group items by source, fall back to the original format
  if (!hasGroupedItems) {
    return (
      <ul
        style={{
          listStyle: 'none',
          padding: 0,
          margin: 0,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '6px',
          marginTop: '5px',
          fontSize: props.fontSize || '10px'
        }}
      >
        {payload.map((entry: any, index: number) => {
          let displayValue = entry.value.replace(/_/g, ' ');

          // Format Bitcoin values
          if (
            displayValue.includes('_000_000') ||
            displayValue.includes(' 000 000')
          ) {
            displayValue = displayValue.replace(
              /(\d+)[\s_]+000[\s_]+000/,
              '$$$1m'
            );
          } else if (
            displayValue.includes('_000') ||
            displayValue.includes(' 000')
          ) {
            displayValue = displayValue.replace(/(\d+)[\s_]+000/, '$$$1k');
          }

          return (
            <li
              key={`item-${index}`}
              style={{ display: 'flex', alignItems: 'center' }}
            >
              <svg width="20" height="10">
                <path
                  strokeWidth="2"
                  fill="none"
                  stroke={entry.color}
                  strokeDasharray={entry.payload.strokeDasharray}
                  d="M0,5 L20,5"
                />
              </svg>
              <span style={{ marginLeft: '4px', color: entry.color }}>
                {displayValue}
              </span>
            </li>
          );
        })}
      </ul>
    );
  }

  const formatDisplayValue = (displayValue: string) => {
    // Format Bitcoin values
    if (
      displayValue.includes('_000_000') ||
      displayValue.includes(' 000 000')
    ) {
      return displayValue.replace(/(\d+)[\s_]+000[\s_]+000/, '$$$1m');
    } else if (displayValue.includes('_000') || displayValue.includes(' 000')) {
      return displayValue.replace(/(\d+)[\s_]+000/, '$$$1k');
    }
    return displayValue;
  };

  const renderEntries = (
    entries: any[],
    sourceName: string,
    logoSrc: string
  ) => {
    if (entries.length === 0) return null;

    const logoHeight = props.fontSize ? parseInt(props.fontSize) * 2 : 20;

    // Set explicit dimensions for each logo based on source
    let logoWidth, logoHeight2;
    let logoStyle = {};

    if (sourceName === 'Polymarket') {
      logoHeight2 = logoHeight;
      logoWidth = logoHeight * 4;
      logoStyle = { marginBottom: '2px' };
    } else if (sourceName === 'Kalshi') {
      // Kalshi logo is made much shorter and given more padding
      logoHeight2 = Math.max(22, logoHeight * 0.5); // Minimum height of 10px
      logoWidth = logoHeight * 2.5;
      logoStyle = {
        paddingTop: '5px',
        paddingBottom: '5px',
        maxHeight: `${logoHeight2}px` // Force maximum height
      };
    }

    return (
      <div style={{ marginBottom: '8px', width: '100%' }}>
        <div
          style={{
            marginBottom: '4px',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <Image
            src={logoSrc}
            alt={sourceName}
            height={logoHeight2}
            width={logoWidth}
            style={logoStyle}
          />
        </div>
        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            fontSize: props.fontSize || '10px',
            marginLeft: '4px'
          }}
        >
          {entries.map((entry: any, index: number) => {
            let displayValue = entry.value.replace(/_/g, ' ');
            displayValue = formatDisplayValue(displayValue);

            return (
              <li
                key={`${sourceName}-item-${index}`}
                style={{ display: 'flex', alignItems: 'center' }}
              >
                <svg width="20" height="10">
                  <path
                    strokeWidth="2"
                    fill="none"
                    stroke={entry.color}
                    strokeDasharray={entry.payload.strokeDasharray}
                    d="M0,5 L20,5"
                  />
                </svg>
                <span style={{ marginLeft: '4px', color: entry.color }}>
                  {displayValue}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        marginTop: '5px'
      }}
    >
      {renderEntries(polymarketEntries, 'Polymarket', '/polymarket-logo-5.png')}
      {renderEntries(kalshiEntries, 'Kalshi', '/kalshi.svg')}
    </div>
  );
};

export function Dashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    combinedMarketsQuery,
    combinedMarketsQuery: usePolymarketDataCombinedMarketsQuery,
    featuredMarketPricesQuery
  } = usePolymarketData();
  const { authenticated, login } = usePrivy();

  // Memoize the columns to prevent unnecessary re-renders
  const columns = React.useMemo(() => DashboardColumns(), []);

  const [sorting, setSorting] = useState<SortingState>(() => {
    return [{ id: 'market_open_interest', desc: true }];
  });

  const [expanded, setExpanded] = useState<ExpandedState>({});

  const [searchTags, setSearchTags] = useState<string[]>(() => {
    const query = searchParams.get('q');
    return query ? query.split(',').filter(Boolean) : [];
  });

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(() => {
    return ['Active'];
  });

  const [selectedSources, setSelectedSources] = useState<string[]>(() => {
    return [];
  });

  const [pageSize, setPageSize] = useState(() => {
    return 20;
  });

  // --- State for New Featured Markets Charts ---
  const [enlargedChartTitle, setEnlargedChartTitle] = useState<string | null>(
    null
  );

  // Use the new hook from DataContext for featured prices
  const {
    data: featuredPrices,
    isLoading: featuredPricesLoading,
    error: featuredPricesApiError
  } = featuredMarketPricesQuery(FEATURED_MARKET_TITLES);

  // Update URL when filters change
  useEffect(() => {
    // Create a reference object for the current search params
    const currentParams = Object.fromEntries(searchParams.entries());

    // Create new parameters
    const params = new URLSearchParams();

    const searchQuery = searchTags.join(',');
    if (searchQuery) {
      params.set('q', searchQuery);
    }

    const statusFilter = selectedStatuses.join(',');
    if (statusFilter && statusFilter !== 'Active') {
      params.set('statusFilter', statusFilter);
    }

    const sourcesFilter = selectedSources.join(',');
    if (sourcesFilter) {
      params.set('sources', sourcesFilter);
    }

    if (
      sorting.length > 0 &&
      JSON.stringify(sorting) !==
        JSON.stringify([{ id: 'market_open_interest', desc: true }])
    ) {
      params.set('sort', JSON.stringify(sorting));
    }

    // Only update URL if parameters have actually changed
    const newParams = Object.fromEntries(params.entries());
    if (JSON.stringify(currentParams) !== JSON.stringify(newParams)) {
      router.push(
        `/polymarket-vs-kalshi${params.toString() ? '?' + params.toString() : ''}`,
        {
          scroll: false
        }
      );
    }
  }, [
    searchTags,
    selectedStatuses,
    selectedSources,
    sorting,
    router,
    searchParams
  ]);

  const { data: fetchedMarketData = [], isLoading: marketDataLoading } =
    usePolymarketDataCombinedMarketsQuery(
      undefined,
      selectedStatuses.length > 0 ? selectedStatuses : undefined,
      selectedSources.length > 0 ? selectedSources : undefined
    );

  // Apply client-side filtering based on searchTags with OR override logic
  const clientFilteredMarketData = React.useMemo(() => {
    if (searchTags.length === 0) return fetchedMarketData;

    const terms = searchTags
      .map((tag) => {
        const originalTag = tag.trim();
        let operator: string | null = null;
        let value = originalTag.toLowerCase();

        if (
          value.startsWith('+') ||
          value.startsWith('|') ||
          value.startsWith('-')
        ) {
          operator = value[0];
          value = value.substring(1);
        }
        return { originalTag, operator, value };
      })
      .filter((term) => term.value !== ''); // Filter out terms that are empty after operator removal

    const notTermsValues = terms
      .filter((t) => t.operator === '-')
      .map((t) => t.value);

    const positiveTerms = terms.filter((t) => t.operator !== '-');
    const positiveTermValues = positiveTerms.map((t) => t.value);

    const hasExplicitOrOperator = positiveTerms.some((t) => t.operator === '|');

    return fetchedMarketData.filter((market: CombinedMarketData) => {
      const marketTitleLower = market.market_title.toLowerCase();
      const eventTitleLower = market.event_title.toLowerCase();
      const eventTagsLower = (market.event_tags || []).map((tag) =>
        tag.toLowerCase()
      );

      const matchesTerm = (termValue: string) => {
        if (!termValue) return false;
        return (
          marketTitleLower.includes(termValue) ||
          eventTitleLower.includes(termValue) ||
          eventTagsLower.some((tag) => tag.includes(termValue))
        );
      };

      let mainConditionMatches;
      if (positiveTermValues.length === 0) {
        // No positive search terms (e.g., query was only '-foo' or operators like '+')
        mainConditionMatches = true;
      } else if (hasExplicitOrOperator) {
        // If any OR operator is present, all positive terms are ORed
        mainConditionMatches = positiveTermValues.some(matchesTerm);
      } else {
        // Default to AND logic for positive terms if no OR operator specified
        mainConditionMatches = positiveTermValues.every(matchesTerm);
      }

      const notConditionSatisfied =
        notTermsValues.length === 0 || !notTermsValues.some(matchesTerm);

      return mainConditionMatches && notConditionSatisfied;
    });
  }, [fetchedMarketData, searchTags]);

  // Group data by event_title for expandable rows
  const groupedData = useMemo(() => {
    if (clientFilteredMarketData.length === 0) {
      return [];
    }

    const eventsMap = new Map<string, CombinedMarketData[]>();

    clientFilteredMarketData.forEach((market: CombinedMarketData) => {
      const key = market.event_title; // Group by event_title
      if (!eventsMap.has(key)) {
        eventsMap.set(key, []);
      }
      eventsMap.get(key)!.push(market);
    });

    return Array.from(eventsMap.entries()).map(
      ([eventTitle, marketsGroup]: [string, CombinedMarketData[]]) => {
        const representativeMarket = marketsGroup[0];

        // Sort markets within the group by outcome_1_price in descending order
        const sortedMarketsGroup = [...marketsGroup].sort((a, b) => {
          const priceA = a.outcome_1_price ?? -Infinity; // Default null/undefined to -Infinity for sorting
          const priceB = b.outcome_1_price ?? -Infinity; // Default null/undefined to -Infinity for sorting
          return priceB - priceA; // For descending order
        });

        return {
          ...representativeMarket, // Spread first market's data for the group row
          event_id: representativeMarket.event_id + '_group', // Ensure unique ID for group row
          market_id: representativeMarket.market_id + '_group_market', // Ensure unique ID for group row if needed by columns
          market_title: eventTitle, // Explicitly set the group's title
          source:
            marketsGroup.length > 0
              ? marketsGroup.every((m) => m.source === marketsGroup[0].source)
                ? marketsGroup[0].source
                : 'Mixed'
              : 'N/A',
          market_status: '', // Clear market-specific status for group row
          outcome_1_price: NaN, // Clear market-specific price for group row
          outcome_2_price: NaN, // Clear market-specific price for group row
          market_volume: marketsGroup.reduce(
            (acc, m: CombinedMarketData) => acc + (m.market_volume || 0),
            0
          ),
          market_open_interest: marketsGroup.reduce(
            (acc, m: CombinedMarketData) => acc + (m.market_open_interest || 0),
            0
          ),
          subRows: sortedMarketsGroup, // Use the sorted markets for subRows
          isGroupRow: true
        };
      }
    );
  }, [clientFilteredMarketData]);

  // Calculate aggregate metrics and prepare data for charts based on client-filtered data
  const { marketChartData, volumeChartData, oiChartData, totalMetrics } =
    useMemo(() => {
      let polymarketCount = 0;
      let kalshiCount = 0;
      let polymarketVolume = 0;
      let kalshiVolume = 0;
      let polymarketOpenInterest = 0;
      let kalshiOpenInterest = 0;

      clientFilteredMarketData.forEach((market: CombinedMarketData) => {
        const sourceLower = market.source?.toLowerCase();
        const volume = market.market_volume || 0;
        const openInterest = market.market_open_interest || 0;

        if (sourceLower === 'polymarket') {
          polymarketCount++;
          polymarketVolume += volume;
          polymarketOpenInterest += openInterest;
        } else if (sourceLower === 'kalshi') {
          kalshiCount++;
          kalshiVolume += volume;
          kalshiOpenInterest += openInterest;
        }
      });

      // Separate data for each chart
      const marketChartData = [
        {
          name: 'Polymarket',
          value: polymarketCount
        },
        {
          name: 'Kalshi',
          value: kalshiCount
        }
      ];
      const volumeChartData = [
        {
          name: 'Polymarket',
          value: polymarketVolume
        },
        {
          name: 'Kalshi',
          value: kalshiVolume
        }
      ];
      const oiChartData = [
        {
          name: 'Polymarket',
          value: polymarketOpenInterest
        },
        {
          name: 'Kalshi',
          value: kalshiOpenInterest
        }
      ];

      const totalMetrics = {
        totalCount: polymarketCount + kalshiCount,
        totalVolume: polymarketVolume + kalshiVolume,
        totalOpenInterest: polymarketOpenInterest + kalshiOpenInterest
      };

      return { marketChartData, volumeChartData, oiChartData, totalMetrics };
    }, [clientFilteredMarketData]);

  // Get all unique sources for filtering from the client-filtered data
  const allSources = React.useMemo(() => {
    const sourceSet = new Set<string>();
    clientFilteredMarketData.forEach((market: CombinedMarketData) => {
      if (market.source) {
        sourceSet.add(market.source);
      }
    });
    // Custom sort to prioritize Polymarket above Kalshi
    return Array.from(sourceSet).sort((a, b) => {
      if (a.toLowerCase() === 'polymarket') return -1;
      if (b.toLowerCase() === 'polymarket') return 1;
      if (a.toLowerCase() === 'kalshi') return -1;
      if (b.toLowerCase() === 'kalshi') return 1;
      return a.localeCompare(b);
    });
  }, [clientFilteredMarketData]);

  // Get all unique statuses for filtering from the client-filtered data
  const allStatuses = React.useMemo(() => {
    const statusSet = new Set<string>();
    clientFilteredMarketData.forEach((market: CombinedMarketData) => {
      if (market.market_status) {
        statusSet.add(market.market_status);
      }
    });
    return Array.from(statusSet).sort();
  }, [clientFilteredMarketData]);

  const formatNumber = (value: number) => value.toLocaleString();
  const formatCurrencyTooltip = (value: number) => formatCurrency(value);

  // Custom formatter for labels to ensure consistency and fit
  const formatLabelValue = (value: number, isCount = false) => {
    let formattedValue;

    if (value >= 1000000000) {
      formattedValue = `${(value / 1000000000).toFixed(1)}B`;
    } else if (value >= 1000000) {
      formattedValue = `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      formattedValue = `${(value / 1000).toFixed(1)}K`;
    } else {
      formattedValue = value.toFixed(1);
    }

    // Remove .0 for market counts
    if (isCount && formattedValue.endsWith('.0')) {
      formattedValue = formattedValue.replace('.0', '');
    }

    return `${isCount ? '' : '$'}${formattedValue}`;
  };

  const barColors: { [key: string]: string } = {
    Polymarket: '#3b82f6',
    Kalshi: '#10b981'
    // Add more if other sources appear in featured markets, though pm_prices example implies polymarket/kalshi
  };
  const lineChartColors = [
    '#8884d8',
    '#82ca9d',
    '#ffc658',
    '#ff7300',
    '#00C49F',
    '#FFBB28',
    '#0088FE',
    '#FF8042'
  ];

  const polymarketColor = '#3b82f6'; // Blue
  const kalshiColor = '#10b981'; // Green
  const lineStyles: (string | undefined)[] = [
    undefined, // Solid
    '5 5', // Dashed
    '2 6', // Dotted
    '10 2', // Long dash short dash
    '1 4', // Short dash long space
    '8 3 2 3' // More complex pattern
  ];

  const newBarSize = 30;
  const chartLeftMargin = 50; // Further reduced margin to minimize space

  const prepareLineChartData = (
    marketData: FeaturedPricePoint[] | undefined,
    marketTitle: string
  ) => {
    if (!marketData || marketData.length === 0) {
      return { data: [], lineConfigs: [] }; // Return lineConfigs instead of lineKeys
    }

    const seriesData: { [dttm: string]: { dttm: string; [key: string]: any } } =
      {};
    const tempLineData: Record<string, { dttm: string; price: number }[]> = {};
    const uniqueOutcomeNames = new Set<string>();

    // First, gather all points for each potential line and unique outcome names
    marketData.forEach((point) => {
      if (!point.dttm || !point.outcomeName || !point.source) return;
      const sanitizedOutcomeName = point.outcomeName
        .replace(/[^a-zA-Z0-9_\s-]/g, '_')
        .trim();
      uniqueOutcomeNames.add(sanitizedOutcomeName);
      const lineKey = `${point.source}_${sanitizedOutcomeName}`;

      if (!tempLineData[lineKey]) {
        tempLineData[lineKey] = [];
      }
      tempLineData[lineKey].push({ dttm: point.dttm, price: point.price });
    });

    // Assign styles to unique outcome names
    const outcomeToStyleMap = new Map<string, string | undefined>();
    const sortedUniqueOutcomeNames = Array.from(uniqueOutcomeNames).sort();
    sortedUniqueOutcomeNames.forEach((name, index) => {
      outcomeToStyleMap.set(name, lineStyles[index % lineStyles.length]);
    });

    const allDataKeys = Object.keys(tempLineData);
    const lineConfigs: {
      dataKey: string;
      outcomeName: string;
      source: string;
      style: string | undefined;
    }[] = [];

    allDataKeys.forEach((dataKey) => {
      const [sourceStr, ...outcomeParts] = dataKey.split('_'); // Renamed to sourceStr to avoid confusion
      const outcomeName = outcomeParts.join('_');

      // Ensure sourceStr is defined and then convert to lowercase for comparison
      if (tempLineData[dataKey] && sourceStr) {
        const currentSource = sourceStr.toLowerCase();
        if (currentSource === 'polymarket' || currentSource === 'kalshi') {
          lineConfigs.push({
            dataKey,
            outcomeName,
            source: sourceStr, // Store original casing for potential use, though comparison is lowercase
            style: outcomeToStyleMap.get(outcomeName)
          });

          // Populate seriesData for chart processing
          tempLineData[dataKey].forEach((point) => {
            if (!seriesData[point.dttm]) {
              seriesData[point.dttm] = { dttm: point.dttm };
            }
            seriesData[point.dttm][dataKey] = point.price;
          });
        }
      }
    });

    // Sort lineConfigs for consistent rendering order (optional, but good practice)
    lineConfigs.sort((a, b) => a.dataKey.localeCompare(b.dataKey));

    const allDttms = Object.keys(seriesData).sort(
      (a, b) => new Date(a).getTime() - new Date(b).getTime()
    );

    const processedData = allDttms.map((dttm) => {
      const entry: any = { dttm };
      lineConfigs.forEach((config) => {
        if (
          seriesData[dttm] &&
          seriesData[dttm][config.dataKey] !== undefined
        ) {
          entry[config.dataKey] = seriesData[dttm][config.dataKey];
        } else {
          entry[config.dataKey] = null; // Ensure key exists for Recharts connectNulls
        }
      });
      return entry;
    });

    return { data: processedData, lineConfigs };
  };

  return (
    <section className="w-full max-w-7xl">
      <div>
        {/* Aggregate Metrics Charts */}
        <div className="grid gap-6 md:grid-cols-3 mb-6 -mt-2">
          {/* Market Count Chart */}
          <div className="p-4 border rounded-lg shadow-sm">
            <h3 className="text-sm font-medium text-center mb-1 text-gray-700">
              Market Count
            </h3>
            <p className="text-center text-lg font-bold mb-3 text-gray-800">
              {totalMetrics.totalCount.toLocaleString()}
            </p>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart
                data={marketChartData}
                layout="vertical"
                margin={{ top: 5, right: 60, left: chartLeftMargin, bottom: 5 }}
                barCategoryGap="20%"
              >
                <XAxis type="number" hide={true} />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  width={chartLeftMargin - 10}
                  tick={<CustomYAxisTick />}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(230, 230, 230, 0.5)' }}
                  formatter={formatNumber}
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '4px',
                    padding: '4px 8px'
                  }}
                />
                <Bar dataKey="value" barSize={newBarSize} radius={[4, 4, 4, 4]}>
                  {marketChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[entry.name]} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    formatter={(value: number) => formatLabelValue(value, true)}
                    style={{ fontSize: '10px', fill: '#374151' }}
                    offset={8}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Volume Chart */}
          <div className="p-4 border rounded-lg shadow-sm">
            <h3 className="text-sm font-medium text-center mb-1 text-gray-700">
              Total Volume
            </h3>
            <p className="text-center text-lg font-bold mb-3 text-gray-800">
              {formatCurrency(totalMetrics.totalVolume)}
            </p>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart
                data={volumeChartData}
                layout="vertical"
                margin={{ top: 5, right: 60, left: chartLeftMargin, bottom: 5 }}
                barCategoryGap="20%"
              >
                <XAxis type="number" hide={true} />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  width={chartLeftMargin - 10}
                  tick={<CustomYAxisTick />}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(230, 230, 230, 0.5)' }}
                  formatter={formatCurrencyTooltip}
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '4px',
                    padding: '4px 8px'
                  }}
                />
                <Bar dataKey="value" barSize={newBarSize} radius={[4, 4, 4, 4]}>
                  {volumeChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[entry.name]} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    formatter={(value: number) => formatLabelValue(value)}
                    style={{ fontSize: '10px', fill: '#374151' }}
                    offset={8}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Open Interest Chart */}
          <div className="p-4 border rounded-lg shadow-sm">
            <h3 className="text-sm font-medium text-center mb-1 text-gray-700">
              Total Open Interest
            </h3>
            <p className="text-center text-lg font-bold mb-3 text-gray-800">
              {formatCurrency(totalMetrics.totalOpenInterest)}
            </p>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart
                data={oiChartData}
                layout="vertical"
                margin={{ top: 5, right: 60, left: chartLeftMargin, bottom: 5 }}
                barCategoryGap="20%"
              >
                <XAxis type="number" hide={true} />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  width={chartLeftMargin - 10}
                  tick={<CustomYAxisTick />}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(230, 230, 230, 0.5)' }}
                  formatter={formatCurrencyTooltip}
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '4px',
                    padding: '4px 8px'
                  }}
                />
                <Bar dataKey="value" barSize={newBarSize} radius={[4, 4, 4, 4]}>
                  {oiChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[entry.name]} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    formatter={(value: number) => formatLabelValue(value)}
                    style={{ fontSize: '10px', fill: '#374151' }}
                    offset={8}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Featured Markets Price Trends Section */}
        <section className="mt-8">
          <h2 className="text-2xl font-display text-gray-800 border-b pb-2 border-gray-200 mb-6">
            Featured Markets
          </h2>
          {featuredPricesLoading && (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
            </div>
          )}
          {featuredPricesApiError && (
            <div className="p-4 border rounded-lg shadow-sm bg-red-50 text-red-700">
              <h3 className="text-md font-medium text-center">
                Error Loading Featured Markets
              </h3>
              <p className="text-center text-sm">
                {featuredPricesApiError.message}
              </p>
            </div>
          )}
          {featuredPrices &&
            !featuredPricesLoading &&
            !featuredPricesApiError && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {FEATURED_MARKET_TITLES.map((marketTitle, idx) => {
                  const chartDetails = prepareLineChartData(
                    featuredPrices[marketTitle],
                    marketTitle
                  );

                  if (!featuredPrices[marketTitle]) {
                    // Data for this specific market title might be missing from API response if no data in DB
                    return (
                      <div
                        key={marketTitle}
                        className="p-4 border rounded-lg shadow-sm"
                      >
                        <h3 className="text-md font-medium text-center mb-2 text-gray-700">
                          {marketTitle}
                        </h3>
                        <div className="flex flex-col justify-center items-center h-[300px]">
                          <FilterX className="h-12 w-12 text-gray-400 mb-2" />
                          <p className="text-center text-sm text-gray-500">
                            No data available for this market.
                          </p>
                        </div>
                      </div>
                    );
                  }
                  if (chartDetails.data.length === 0) {
                    return (
                      <div
                        key={marketTitle}
                        className="p-4 border rounded-lg shadow-sm"
                      >
                        <h3 className="text-md font-medium text-center mb-2 text-gray-700">
                          {marketTitle}
                        </h3>
                        <div className="flex flex-col justify-center items-center h-[300px]">
                          <FilterX className="h-12 w-12 text-gray-400 mb-2" />
                          <p className="text-center text-sm text-gray-500">
                            No price history found for the last 30 days.
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={marketTitle}
                      className="p-4 border rounded-lg shadow-sm relative"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h3
                          className="text-md font-medium text-center text-gray-700 truncate flex-grow pr-2"
                          title={marketTitle}
                        >
                          {marketTitle}
                        </h3>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-2 right-2 h-7 w-7"
                          onClick={() => setEnlargedChartTitle(marketTitle)}
                          title="Enlarge chart"
                        >
                          <Maximize className="h-4 w-4" />
                        </Button>
                      </div>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart
                          data={chartDetails.data}
                          margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#e0e0e0"
                          />
                          <XAxis
                            dataKey="dttm"
                            angle={-45}
                            textAnchor="end"
                            height={50}
                            tickFormatter={(
                              isoString: string,
                              index: number
                            ) => {
                              if (!isoString || typeof isoString !== 'string') {
                                return 'Date Err';
                              }
                              const date = new Date(isoString);
                              if (isNaN(date.getTime())) {
                                return 'Date Err';
                              }
                              return date.toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric'
                              });
                            }}
                            interval="preserveStartEnd"
                            tick={{ fontSize: '10px', fill: '#6b7280' }}
                          />
                          <YAxis
                            domain={['auto', 'auto']}
                            tickFormatter={(tick) =>
                              typeof tick === 'number'
                                ? `${(tick * 100).toFixed(0)}%`
                                : tick
                            }
                            tick={{ fontSize: '10px', fill: '#6b7280' }}
                            width={40}
                          />
                          <Tooltip
                            formatter={(value: number, name: string, props) => {
                              let sourcePrefix = '';
                              if (typeof props.dataKey === 'string') {
                                if (props.dataKey.startsWith('Polymarket_'))
                                  sourcePrefix = 'P: ';
                                if (props.dataKey.startsWith('Kalshi_'))
                                  sourcePrefix = 'K: ';
                              }

                              // Simple replacement for Bitcoin values
                              let displayName = name.replace(/_/g, ' ');
                              if (marketTitle.includes('Bitcoin')) {
                                if (displayName.includes('000 000')) {
                                  // Convert "1 000 000" to "$1m"
                                  displayName = displayName.replace(
                                    /(\d+)[\s_]+000[\s_]+000/,
                                    '$$$1m'
                                  );
                                } else if (displayName.includes('000')) {
                                  // Convert "125 000" to "$125k"
                                  displayName = displayName.replace(
                                    /(\d+)[\s_]+000/,
                                    '$$$1k'
                                  );
                                }
                              }

                              return [
                                typeof value === 'number'
                                  ? `${(value * 100).toFixed(0)}%`
                                  : value,
                                `${sourcePrefix}${displayName}`
                              ];
                            }}
                            labelFormatter={(label: string) =>
                              new Date(label).toLocaleString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            }
                            contentStyle={{
                              fontSize: '12px',
                              borderRadius: '4px',
                              padding: '4px 8px'
                            }}
                            itemSorter={(item: any) => {
                              // Sort by numeric value in descending order
                              return -((item.value as number) || 0);
                            }}
                          />
                          <Legend
                            wrapperStyle={{
                              // paddingTop: '10px',
                              fontSize: '10px'
                            }}
                            content={<CustomizedLegend fontSize="10px" />}
                          />
                          {chartDetails.lineConfigs.map((config, index) => (
                            <Line
                              key={config.dataKey}
                              type="monotone"
                              dataKey={config.dataKey}
                              stroke={
                                config.source &&
                                config.source.toLowerCase() === 'polymarket'
                                  ? polymarketColor
                                  : kalshiColor
                              }
                              strokeDasharray={config.style}
                              strokeWidth={2}
                              dot={false}
                              activeDot={false}
                              connectNulls={true}
                              name={config.outcomeName}
                            />
                          ))}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  );
                })}
              </div>
            )}
        </section>

        {/* Modal for Enlarged Chart */}
        {enlargedChartTitle &&
          featuredPrices &&
          featuredPrices[enlargedChartTitle] &&
          (() => {
            // Perform data preparation outside the direct JSX return of this block if it helps clarity/scoping
            const chartMarketData = featuredPrices[enlargedChartTitle!];
            const chartDetails = prepareLineChartData(
              chartMarketData,
              enlargedChartTitle!
            );
            const modalChartHeight = 500; // Fixed height

            return (
              <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white p-5 rounded-xl shadow-2xl w-full max-w-5xl h-auto max-h-[90vh] flex flex-col"
                >
                  <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                    <h3
                      className="text-xl font-semibold text-gray-800 truncate"
                      title={enlargedChartTitle}
                    >
                      {enlargedChartTitle}
                    </h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setEnlargedChartTitle(null)}
                      title="Close"
                    >
                      <X className="h-6 w-6 text-gray-600 hover:text-gray-800" />
                    </Button>
                  </div>
                  <div className="flex-grow overflow-y-auto">
                    {chartDetails.data.length === 0 ? (
                      <div className="flex flex-col justify-center items-center h-full">
                        <FilterX className="h-16 w-16 text-gray-400 mb-3" />
                        <p className="text-lg text-gray-600">
                          No price history available to display for this market.
                        </p>
                      </div>
                    ) : (
                      <ResponsiveContainer
                        width="100%"
                        height={modalChartHeight}
                      >
                        <LineChart
                          data={chartDetails.data}
                          margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#e5e7eb"
                          />
                          <XAxis
                            dataKey="dttm"
                            angle={-40}
                            textAnchor="end"
                            height={20}
                            tickFormatter={(isoString: string) => {
                              if (!isoString || typeof isoString !== 'string')
                                return 'Date Err';
                              const date = new Date(isoString);
                              if (isNaN(date.getTime())) return 'Date Err';
                              return date.toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric'
                              });
                            }}
                            interval="preserveStartEnd"
                            tick={{ fontSize: '11px', fill: '#4b5563' }}
                          />
                          <YAxis
                            domain={['auto', 'auto']}
                            tickFormatter={(tick) =>
                              typeof tick === 'number'
                                ? `${(tick * 100).toFixed(0)}%`
                                : tick
                            }
                            tick={{ fontSize: '11px', fill: '#4b5563' }}
                            width={55}
                          />
                          <Tooltip
                            formatter={(value: number, name: string, props) => {
                              let sourcePrefix = '';
                              if (typeof props.dataKey === 'string') {
                                if (props.dataKey.startsWith('Polymarket_'))
                                  sourcePrefix = 'P: ';
                                else if (props.dataKey.startsWith('Kalshi_'))
                                  sourcePrefix = 'K: ';
                              }

                              // Simple replacement for Bitcoin values
                              let displayName = name.replace(/_/g, ' ');
                              if (
                                enlargedChartTitle &&
                                enlargedChartTitle.includes('Bitcoin')
                              ) {
                                if (displayName.includes('000 000')) {
                                  // Convert "1 000 000" to "$1m"
                                  displayName = displayName.replace(
                                    /(\d+)[\s_]+000[\s_]+000/,
                                    '$$$1m'
                                  );
                                } else if (displayName.includes('000')) {
                                  // Convert "125 000" to "$125k"
                                  displayName = displayName.replace(
                                    /(\d+)[\s_]+000/,
                                    '$$$1k'
                                  );
                                }
                              }

                              return [
                                typeof value === 'number'
                                  ? `${(value * 100).toFixed(0)}%`
                                  : value,
                                `${sourcePrefix}${displayName}`
                              ];
                            }}
                            labelFormatter={(label: string) =>
                              new Date(label).toLocaleString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            }
                            contentStyle={{
                              fontSize: '12px',
                              borderRadius: '6px',
                              padding: '8px 12px',
                              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                            }}
                            itemSorter={(item: any) => {
                              // Sort by numeric value in descending order
                              return -((item.value as number) || 0);
                            }}
                            cursor={{ stroke: '#cbd5e1', strokeWidth: 1.5 }}
                          />
                          <Legend
                            wrapperStyle={{
                              paddingTop: '40px',
                              paddingBottom: '10px',
                              fontSize: '12px'
                            }}
                            content={<CustomizedLegend fontSize="12px" />}
                            align="center"
                          />
                          {chartDetails.lineConfigs.map((config) => (
                            <Line
                              key={config.dataKey}
                              type="monotone"
                              dataKey={config.dataKey}
                              stroke={
                                config.source &&
                                config.source.toLowerCase() === 'polymarket'
                                  ? polymarketColor
                                  : kalshiColor
                              }
                              strokeDasharray={config.style}
                              strokeWidth={2.5}
                              dot={false}
                              activeDot={false}
                              connectNulls={true}
                              name={config.outcomeName}
                            />
                          ))}
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </motion.div>
              </div>
            );
          })()}

        <div className="mb-6">
          <h2 className="text-2xl font-display text-gray-800 border-b pb-2 border-gray-200 mb-4 mt-8">
            All Markets
          </h2>
          <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <TagsInput
                tags={searchTags}
                onTagsChange={setSearchTags}
                placeholder="Search terms..."
                className="w-full"
              />
              <div className="mt-2 text-xs text-gray-500">
                Click on a search term to cycle through AND (+), OR (|), NOT (-)
                operators.
              </div>
            </div>
            <div>
              <SourceFilter
                sources={allSources}
                selectedSources={selectedSources}
                onSelect={setSelectedSources}
                className="w-full"
              />
            </div>
            <div className="flex items-start gap-2">
              <StatusFilter
                selectedStatuses={selectedStatuses}
                onSelect={setSelectedStatuses}
                availableStatuses={allStatuses}
                className="w-full"
              />
            </div>
          </div>
        </div>

        <div>
          <DataTable
            columns={columns}
            data={groupedData}
            sorting={sorting}
            onSortingChange={setSorting}
            pageSize={pageSize}
            isLoading={marketDataLoading}
            onPageSizeChange={setPageSize}
            expanded={expanded}
            onExpandedChange={setExpanded}
            getSubRows={(originalRow: any) => originalRow.subRows}
          />
          <p className="mt-6 text-xs text-gray-500 italic">
            Note: Data is updated hourly.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
