'use client';

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface OpenInterestData {
  dt: string;
  event_open_interest_total: number;
}

interface OpenInterestLineChartProps {
  title?: string;
  subtitle?: string;
  data: OpenInterestData[];
}

function formatCurrency(value: number) {
  return `$${Math.round(value).toLocaleString()}`;
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  const month = date.toLocaleString('en-US', { month: 'short' });
  const day = date.getDate();
  return `${month} ${day}`;
}

export const OpenInterestLineChart: React.FC<OpenInterestLineChartProps> = ({
  title = 'Open Interest Over Time',
  subtitle = 'Daily open interest for this market',
  data
}) => {
  if (!data || data.length === 0) {
    return (
      <Card className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-200">
        <CardHeader className="pb-0">
          <CardTitle className="text-xl">{title}</CardTitle>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex justify-center items-center h-64">
            <p className="text-muted-foreground">No data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = data.map((item) => ({
    date: item.dt,
    openInterest: item.event_open_interest_total
  }));

  return (
    <Card className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-200">
      <CardHeader className="pb-0">
        <CardTitle className="text-xl">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 5,
                right: 20,
                left: 20,
                bottom: 5
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                tickFormatter={formatDate}
                interval="preserveStartEnd"
                minTickGap={40}
              />
              <YAxis
                tickFormatter={(value) => formatCurrency(value)}
                width={80}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value: number) => [
                  formatCurrency(value),
                  'Open Interest'
                ]}
                labelFormatter={(label) => `Date: ${formatDate(label)}`}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #ccc'
                }}
              />
              <Line
                type="monotone"
                dataKey="openInterest"
                name="Open Interest"
                stroke="#191919"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default OpenInterestLineChart;
