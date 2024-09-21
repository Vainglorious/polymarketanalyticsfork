import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltip } from './chart';
import { format } from 'date-fns';
import CustomTooltip from './CustomToolTip';

interface BarCardProps {
  title: string;
  icon: React.ElementType;
  chartConfig: ChartConfig;
  chartData: any;
  valueKey: 'count' | 'volume';
  question_slug: string;
}

const BarCard: React.FC<BarCardProps> = ({
  title,
  icon: Icon,
  chartConfig,
  chartData,
  valueKey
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
                payload={payload || []}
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

export default BarCard;
