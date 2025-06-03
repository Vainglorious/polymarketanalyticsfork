import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pie, PieChart, Cell, Label } from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/Chart';

// Define the color palette using the new data colors
const DISTINCT_COLORS = [
  '#53B97C', // Good (Green)
  '#676767', // Neutral (Gray)
  '#F0AB49', // Not Great (Orange)
  '#E55A47', // Bad (Red)
  '#191919' // Off-black for additional data points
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
  <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-lg sm:text-xl text-gray-900">
        {title}
      </CardTitle>
      <Icon className="h-4 w-4 text-gray-500" />
    </CardHeader>
    <CardContent className="flex-1 p-0 flex justify-center items-center">
      {pieChartData.length === 0 ? (
        <div className="text-2xl font-bold mb-4 text-gray-500">n/a</div>
      ) : (
        <ChartContainer
          config={pieChartConfig}
          className="mx-auto w-full max-w-[280px] aspect-square -mt-6 -mb-2"
        >
          <PieChart width={280} height={280}>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
              wrapperStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '4px',
                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
              }}
            />
            <Pie
              data={pieChartData}
              dataKey="value"
              nameKey="question"
              innerRadius={70}
              outerRadius={110}
              strokeWidth={5}
              paddingAngle={1}
            >
              {pieChartData.map(
                (
                  entry: { fill?: string; value: number; question: string },
                  index: number
                ) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.fill ||
                      DISTINCT_COLORS[index % DISTINCT_COLORS.length]
                    }
                  />
                )
              )}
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
                          className="fill-gray-900 text-2xl font-bold"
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
                          className="fill-gray-500"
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
