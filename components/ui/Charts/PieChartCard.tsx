import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Pie, PieChart, Cell, Label } from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/Chart';

// Define the color palette
const DISTINCT_COLORS = [
  '#f97316', // Orange (Primary)
  '#fb923c', // Light Orange
  '#fdba74', // Lighter Orange
  '#fed7aa', // Very Light Orange
  '#ffedd5' // Extremely Light Orange
];

interface PieChartCardProps {
  title: string;
  icon: React.ElementType;
  pieChartData: any;
  pieChartConfig: ChartConfig;
  isLoss: boolean;
}

const PieChartCard: React.FC<PieChartCardProps> = ({
  title,
  icon: Icon,
  pieChartData,
  pieChartConfig,
  isLoss
}) => (
  <Card className="bg-black border-orange-900/30">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-lg sm:text-xl text-white">{title}</CardTitle>
      <Icon className="h-4 w-4 text-orange-500" />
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
                backgroundColor: 'black',
                border: '1px solid #f97316',
                borderRadius: '4px'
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
                <Cell
                  key={`cell-${index}`}
                  fill={DISTINCT_COLORS[index % DISTINCT_COLORS.length]}
                />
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
                        style={{ fontSize: '14px' }}
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-white text-2xl font-bold"
                        >
                          {title !== 'Current Shares by Position' && '$'}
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
                          y={(viewBox.cy || 0) + 20}
                          className="fill-orange-500"
                        >
                          Total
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

export default PieChartCard;
