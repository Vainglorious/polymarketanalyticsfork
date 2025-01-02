import React, { useRef, useState } from 'react';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ChartContainer } from '@/components/ui/Chart';
import { Button } from '@/components/ui/Button/Button';
import { Copy, Loader2, Check } from 'lucide-react';
import html2canvas from 'html2canvas';

interface BarChartData {
  event_title?: string;
  trader?: string;
  trader_name?: string;
  value: number;
  trader_id?: string;
  event_id?: string;
}

interface BarChartCardProps {
  title: string;
  subtitle?: string;
  data: BarChartData[];
  isLoss: boolean;
  isMarketDashboard?: boolean;
  isPercentage?: boolean;
  barColor?: string;
  selectedTraderName?: string;
  selectedEventTitle?: string;
}

export function BarChartCard({
  title,
  subtitle,
  data,
  isLoss,
  isMarketDashboard = false,
  isPercentage = false,
  barColor,
  selectedTraderName,
  selectedEventTitle
}: BarChartCardProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isCopying, setIsCopying] = useState(false);
  const [showCheck, setShowCheck] = useState(false);

  const copyChartToClipboard = async () => {
    console.log('Starting copy process...');
    if (!cardRef.current || isCopying) return;

    console.log('Refs validated, starting copy...');
    setIsCopying(true);
    try {
      const container = document.createElement('div');
      container.style.backgroundColor = '#060759';
      container.style.padding = '20px';
      container.style.width = 'fit-content';

      const header = document.createElement('div');
      header.style.display = 'flex';
      header.style.flexDirection = 'column';
      header.style.gap = '8px';
      header.style.marginBottom = '20px';

      const logoContainer = document.createElement('div');
      logoContainer.style.display = 'flex';
      logoContainer.style.alignItems = 'center';
      logoContainer.style.gap = '4px';
      logoContainer.style.height = '16px';

      const logo = document.createElement('img');
      logo.src = '/polymarket.png';
      logo.style.height = '12px';
      logo.style.width = 'auto';
      logo.style.display = 'block';
      logo.style.marginTop = '0px';

      const siteName = document.createElement('span');
      siteName.textContent = 'PolymarketAnalytics.com';
      siteName.style.fontSize = '12px';
      siteName.style.fontWeight = 'bold';
      siteName.style.color = 'white';
      siteName.style.lineHeight = '24px';
      siteName.style.display = 'block';
      siteName.style.marginTop = '-15px';

      logoContainer.appendChild(logo);
      logoContainer.appendChild(siteName);
      header.appendChild(logoContainer);

      if (selectedTraderName || selectedEventTitle) {
        const subtitle = document.createElement('div');
        subtitle.style.color = 'white';
        subtitle.style.fontSize = '24px';
        subtitle.style.fontWeight = 'bold';
        subtitle.style.marginTop = '0px';
        subtitle.style.marginBottom = '4px';
        subtitle.style.textAlign = 'center';
        subtitle.style.width = '100%';
        subtitle.textContent = selectedTraderName || selectedEventTitle || '';
        header.appendChild(subtitle);
      }

      container.appendChild(header);

      const clone = cardRef.current.cloneNode(true) as HTMLElement;

      const copyButton = clone.querySelector('button');
      if (copyButton) {
        copyButton.remove();
      }

      clone.style.backgroundColor = 'white';
      clone.style.borderRadius = '8px';
      clone.style.padding = '8px';

      const chartContainer = clone.querySelector('[data-chart]');
      if (chartContainer) {
        (chartContainer as HTMLElement).style.width = isMarketDashboard
          ? '500px'
          : '500px';
      }

      container.appendChild(clone);
      document.body.appendChild(container);

      const canvas = await html2canvas(container, {
        backgroundColor: '#060759',
        scale: 2,
        logging: false,
        onclone: (clonedDoc, element) => {
          element.style.width = 'fit-content';
          element.style.height = 'fit-content';
        }
      });

      document.body.removeChild(container);

      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({
                'image/png': blob
              })
            ]);
            setShowCheck(true);
            setTimeout(() => setShowCheck(false), 2000);
          } catch (err) {
            console.error('Failed to copy chart:', err);
          }
        }
      }, 'image/png');
    } catch (err) {
      console.error('Failed to generate chart image:', err);
    } finally {
      setIsCopying(false);
    }
  };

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
    <Card className="w-full bg-[#f8fafc]" ref={cardRef}>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg sm:text-xl">{title}</CardTitle>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            console.log('Button clicked');
            copyChartToClipboard();
          }}
          disabled={isCopying || showCheck}
          title="Copy chart to clipboard"
        >
          {isCopying ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : showCheck ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{}}
          className={`${
            isMarketDashboard ? 'h-[300px]' : 'h-[400px]'
          } w-full overflow-x-auto`}
          ref={chartRef}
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
            width={isMarketDashboard ? 500 : 700}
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
                      <a href={`/traders/${item.trader_id}`}>
                        <text
                          x={-3}
                          y={0}
                          dy={4}
                          textAnchor="end"
                          fill="hsl(var(--foreground))"
                          fontSize={12}
                          className="hover:fill-[#2563eb] hover:underline"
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
                      <a href={`/markets/${item.event_id}`}>
                        {lines.map((line, i) => (
                          <text
                            key={i}
                            x={-170}
                            y={i * 14}
                            dy={-10}
                            textAnchor="start"
                            fill="hsl(var(--foreground))"
                            fontSize={12}
                            className="hover:fill-[#2563eb] hover:underline"
                          >
                            {line}
                          </text>
                        ))}
                      </a>
                    </g>
                  );
                }
              }}
            />
            <Bar
              dataKey="value"
              fill={
                barColor ||
                (isLoss ? 'hsl(var(--destructive))' : 'rgb(22 163 74)')
              }
              radius={[0, 4, 4, 0]}
              label={{
                position: 'right',
                fill: 'hsl(var(--foreground))',
                fontSize: isMarketDashboard ? 12 : 10,
                formatter: (value: number) =>
                  isPercentage
                    ? `${value.toFixed(1)}%`
                    : `$${Math.round(value).toLocaleString()}`
              }}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
