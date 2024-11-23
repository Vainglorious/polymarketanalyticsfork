import React from 'react';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ChartContainer } from '@/components/ui/Chart';

interface BarChartData {
  event_title?: string;
  trader?: string;
  value: number;
  trader_id?: string;
}

interface BarChartCardProps {
  title: string;
  subtitle?: string;
  data: BarChartData[];
  isLoss: boolean;
  isMarketDashboard?: boolean;
}

export function BarChartCard({
  title,
  subtitle,
  data,
  isLoss,
  isMarketDashboard = false
}: BarChartCardProps) {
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

  const truncateName = (name: string) => {
    if (name.length <= 12) return name;
    return `${name.slice(0, 11)}...`;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">{title}</CardTitle>
        {subtitle && (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        )}
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{}}
          className={`${isMarketDashboard ? 'h-[300px]' : 'h-[400px]'} w-full overflow-x-auto`}
        >
          <BarChart
            data={data}
            layout="vertical"
            margin={{
              top: 5,
              right: isMarketDashboard ? 60 : 50,
              left: isMarketDashboard ? 25 : 10,
              bottom: 5
            }}
            width={350}
            height={isMarketDashboard ? 300 : 400}
          >
            <XAxis type="number" hide />
            <YAxis
              dataKey={isMarketDashboard ? 'trader' : 'event_title'}
              type="category"
              width={isMarketDashboard ? 70 : 170}
              tick={(props) => {
                const { x, y, payload, index } = props;
                const item = data[index];

                if (isMarketDashboard) {
                  const truncatedName = truncateName(item.trader || '');
                  return (
                    <g transform={`translate(${x},${y})`}>
                      <a
                        href={`https://polymarket.com/profile/${item.trader_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <text
                          x={-3}
                          y={0}
                          dy={4}
                          textAnchor="end"
                          fill="hsl(var(--foreground))"
                          fontSize={12}
                          data-title={item.trader}
                        >
                          {truncatedName}
                        </text>
                      </a>
                    </g>
                  );
                } else {
                  const lines = wrapText(item.event_title || '', 30);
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
                }
              }}
            />
            <Bar
              dataKey="value"
              fill={isLoss ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'}
              radius={[0, 4, 4, 0]}
              label={{
                position: 'right',
                fill: 'hsl(var(--foreground))',
                fontSize: isMarketDashboard ? 12 : 10,
                formatter: (value: number) =>
                  `$${Math.round(value).toLocaleString()}`
              }}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
