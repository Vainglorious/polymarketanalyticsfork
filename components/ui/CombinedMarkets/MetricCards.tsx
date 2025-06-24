'use client';

import React, { useMemo } from 'react';
import { usePolymarketData } from '@/context/DataContext';
import { useQueryClient } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList
} from 'recharts';
import Image from 'next/image';

interface MarketMetrics {
  source: string;
  market_count: number;
  market_open_interest: number;
  market_volume: number;
}

// Simple currency formatting function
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
  let homepageUrl = '';

  if (payload.value === 'Polymarket') {
    logoSrc = '/polymarket-logo.png';
    logoWidth = logoSize * 4; // Wider Polymarket logo
    homepageUrl = 'https://polymarket.com';
  } else if (payload.value === 'Kalshi') {
    logoSrc = '/kalshi.svg';
    logoWidth = logoSize * 2; // Kalshi logo aspect ratio
    homepageUrl = 'https://kalshi.com';
  } else if (payload.value === 'Limitless') {
    logoSrc = '/limitless.jpeg'; // Add Limitless logo
    logoWidth = logoSize * 4; // Reduced width for better aspect ratio
    homepageUrl = 'https://limitless.exchange';
  }

  if (logoSrc) {
    return (
      <g transform={`translate(${adjustedX},${y - logoSize / 2})`}>
        <foreignObject width={logoWidth} height={logoSize}>
          <a
            href={homepageUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'block', width: '100%', height: '100%' }}
          >
            <img
              src={logoSrc}
              alt={payload.value}
              style={{
                height: logoSize,
                width: logoWidth,
                cursor: 'pointer',
                transition: 'opacity 0.2s',
                objectFit: 'contain',
                objectPosition: 'center'
              }}
              onMouseOver={(e) => (e.currentTarget.style.opacity = '0.8')}
              onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
            />
          </a>
        </foreignObject>
      </g>
    );
  }

  return null;
};

export function MetricCards() {
  const { marketMetricsQuery } = usePolymarketData();
  const queryClient = useQueryClient();

  // Fetch market metrics for the aggregate charts with explicit refetch
  const {
    data: marketMetricsData,
    isLoading: metricsLoading,
    refetch
  } = marketMetricsQuery();

  // Force refetch on component mount to ensure fresh data
  React.useEffect(() => {
    // Invalidate the cache and refetch immediately
    queryClient.invalidateQueries({ queryKey: ['marketMetrics'] });
    refetch();
  }, [queryClient, refetch]); // Include dependencies

  // Calculate aggregate metrics and prepare data for charts from API data
  const { marketChartData, volumeChartData, oiChartData, totalMetrics } =
    useMemo(() => {
      // Use API data if available, otherwise fall back to empty arrays
      const metricsData: MarketMetrics[] = marketMetricsData?.data || [];

      // Create chart data arrays with default values
      const marketChartData = [
        {
          name: 'Polymarket',
          value: Number(
            metricsData.find(
              (m: MarketMetrics) => m.source.toLowerCase() === 'polymarket'
            )?.market_count || 0
          )
        },
        {
          name: 'Kalshi',
          value: Number(
            metricsData.find(
              (m: MarketMetrics) => m.source.toLowerCase() === 'kalshi'
            )?.market_count || 0
          )
        },
        {
          name: 'Limitless',
          value: Number(
            metricsData.find(
              (m: MarketMetrics) => m.source.toLowerCase() === 'limitless'
            )?.market_count || 0
          )
        }
      ];

      const volumeChartData = [
        {
          name: 'Polymarket',
          value: Number(
            metricsData.find(
              (m: MarketMetrics) => m.source.toLowerCase() === 'polymarket'
            )?.market_volume || 0
          )
        },
        {
          name: 'Kalshi',
          value: Number(
            metricsData.find(
              (m: MarketMetrics) => m.source.toLowerCase() === 'kalshi'
            )?.market_volume || 0
          )
        },
        {
          name: 'Limitless',
          value: Number(
            metricsData.find(
              (m: MarketMetrics) => m.source.toLowerCase() === 'limitless'
            )?.market_volume || 0
          )
        }
      ];

      const oiChartData = [
        {
          name: 'Polymarket',
          value: Number(
            metricsData.find(
              (m: MarketMetrics) => m.source.toLowerCase() === 'polymarket'
            )?.market_open_interest || 0
          )
        },
        {
          name: 'Kalshi',
          value: Number(
            metricsData.find(
              (m: MarketMetrics) => m.source.toLowerCase() === 'kalshi'
            )?.market_open_interest || 0
          )
        },
        {
          name: 'Limitless',
          value: Number(
            metricsData.find(
              (m: MarketMetrics) => m.source.toLowerCase() === 'limitless'
            )?.market_open_interest || 0
          )
        }
      ];

      // Calculate totals
      const totalMetrics = {
        totalCount: metricsData.reduce(
          (sum: number, m: MarketMetrics) => sum + Number(m.market_count || 0),
          0
        ),
        totalVolume: metricsData.reduce(
          (sum: number, m: MarketMetrics) => sum + Number(m.market_volume || 0),
          0
        ),
        totalOpenInterest: metricsData.reduce(
          (sum: number, m: MarketMetrics) =>
            sum + Number(m.market_open_interest || 0),
          0
        )
      };

      return { marketChartData, volumeChartData, oiChartData, totalMetrics };
    }, [marketMetricsData]);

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
    Kalshi: '#10b981',
    Limitless: '#1f2937'
  };

  const newBarSize = 30;
  const chartLeftMargin = 50; // Further reduced margin to minimize space

  if (metricsLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-3 mb-6 -mt-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="p-4 border rounded-lg shadow-sm bg-white">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-6 bg-gray-200 rounded mb-3"></div>
              <div className="h-24 bg-gray-200 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-3 mb-6 -mt-2">
      {/* Market Count Chart */}
      <div className="p-4 border rounded-lg shadow-sm bg-white">
        <h3 className="text-sm font-medium text-center mb-1 text-gray-700">
          Total Markets
        </h3>
        <p className="text-center text-lg font-bold mb-3 text-gray-800">
          {totalMetrics.totalCount.toLocaleString()}
        </p>
        <ResponsiveContainer width="100%" height={120}>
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
      <div className="p-4 border rounded-lg shadow-sm bg-white">
        <h3 className="text-sm font-medium text-center mb-1 text-gray-700">
          Total Volume
        </h3>
        <p className="text-center text-lg font-bold mb-3 text-gray-800">
          {formatCurrency(totalMetrics.totalVolume)}
        </p>
        <ResponsiveContainer width="100%" height={120}>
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
      <div className="p-4 border rounded-lg shadow-sm bg-white">
        <h3 className="text-sm font-medium text-center mb-1 text-gray-700">
          Total Open Interest
        </h3>
        <p className="text-center text-lg font-bold mb-3 text-gray-800">
          {formatCurrency(totalMetrics.totalOpenInterest)}
        </p>
        <ResponsiveContainer width="100%" height={120}>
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
  );
}
