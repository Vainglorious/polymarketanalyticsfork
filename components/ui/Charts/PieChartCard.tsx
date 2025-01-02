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
  '#E6E6EA', // Light Gray
  '#000066', // Navy Blue
  '#F0F0FF', // Very Light Blue
  '#9999B3', // Medium Gray-Blue
  '#333366' // Dark Blue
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
  <Card className="bg-[#f8fafc]">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-lg sm:text-xl">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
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
                backgroundColor: 'white',
                border: 'none'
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
                          className="fill-foreground text-2xl font-bold"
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
                          className="fill-muted-foreground"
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
