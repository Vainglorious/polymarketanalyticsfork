import React, { useRef, useState } from 'react';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  icon_url?: string;
}

interface BarChartCardProps {
  title: string;
  subtitle?: React.ReactNode;
  data: BarChartData[];
  isLoss: boolean;
  isMarketDashboard?: boolean;
  labelKey?: string;
  isPercentage?: boolean;
  barColor?: string;
  selectedTraderName?: string;
  selectedEventTitle?: string;
  isCategory?: boolean;
  chartHeight?: number;
}

export function BarChartCard({
  title,
  subtitle,
  data,
  isLoss,
  isMarketDashboard = false,
  labelKey,
  isPercentage = false,
  barColor,
  selectedTraderName,
  selectedEventTitle,
  isCategory = false,
  chartHeight
}: BarChartCardProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isCopying, setIsCopying] = useState(false);
  const [showCheck, setShowCheck] = useState(false);

  // Determine if the copy button should be shown
  const showCopyButton = ![
    'Current Prices',
    'Volume',
    'Open Interest'
  ].includes(title);

  const determineBarColor = () => {
    if (barColor) return barColor;
    if (title.includes('Top Losers')) return '#E55A47'; // Bad (Red)
    if (
      title.includes('Top Wins') ||
      title.includes('Top 10 Winners') ||
      title.includes('Winning Categories')
    )
      return '#53B97C'; // Good (Green)
    return isLoss ? '#E55A47' : '#676767'; // Default red for loss, neutral otherwise
  };

  const copyChartToClipboard = async () => {
    if (!cardRef.current || isCopying) return;

    setIsCopying(true);
    try {
      const container = document.createElement('div');
      container.style.backgroundColor = '#191919';
      container.style.padding = '20px';
      container.style.width = 'fit-content';

      const header = document.createElement('div');
      header.style.display = 'flex';
      header.style.flexDirection = 'column';
      header.style.gap = '8px';
      header.style.marginBottom = '20px';

      const sourceText = document.createElement('span');
      sourceText.textContent = 'Source: PolymarketAnalytics.com';
      sourceText.style.fontSize = '14px';
      sourceText.style.color = '#ffffff';
      sourceText.style.fontStyle = 'italic';
      sourceText.style.textAlign = 'right';
      sourceText.style.marginTop = '8px';

      if (selectedTraderName || selectedEventTitle) {
        const subtitle = document.createElement('div');
        subtitle.style.color = '#ffffff';
        subtitle.style.fontSize = '24px';
        subtitle.style.fontWeight = 'bold';
        subtitle.style.marginTop = '-8px';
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

      clone.style.backgroundColor = '#ffffff';
      clone.style.borderRadius = '8px';
      clone.style.padding = '8px';
      clone.style.border = '1px solid rgba(255, 255, 255, 0.2)';
      clone.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';

      const textElements = clone.querySelectorAll('text');
      textElements.forEach((text) => {
        if (text.getAttribute('fill') === '#6b7280') {
          text.setAttribute('fill', '#6b7280');
        }
      });

      const gridElements = clone.querySelectorAll('line');
      gridElements.forEach((line) => {
        if (line.getAttribute('stroke') === '#e5e7eb') {
          line.setAttribute('stroke', '#e5e7eb');
        }
      });

      const chartContainer = clone.querySelector('[data-chart]');
      if (chartContainer) {
        (chartContainer as HTMLElement).style.width = isMarketDashboard
          ? '500px'
          : '500px';
        (chartContainer as HTMLElement).style.backgroundColor = '#ffffff';
      }

      container.appendChild(clone);
      container.appendChild(sourceText);

      document.body.appendChild(container);

      const canvas = await html2canvas(container, {
        backgroundColor: '#191919',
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

  return (
    <Card
      className="w-full bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full"
      ref={cardRef}
    >
      <CardHeader className="flex flex-row items-center justify-between -mb-2">
        <div>
          <CardTitle className="text-lg sm:text-xl text-gray-900">
            {title}
          </CardTitle>
          {subtitle && <div className="text-sm text-gray-600">{subtitle}</div>}
        </div>
        {showCopyButton && (
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              copyChartToClipboard();
            }}
            disabled={isCopying || showCheck}
            title="Copy chart to clipboard"
            className="border-gray-200 text-off-black hover:bg-gray-50"
          >
            {isCopying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : showCheck ? (
              <Check className="h-4 w-4 text-data-good" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{}}
          className={`w-full overflow-x-auto ${chartHeight ? '' : isMarketDashboard ? 'h-[300px]' : 'h-[400px]'}`}
          style={{ height: chartHeight ? `${chartHeight}px` : undefined }}
          ref={chartRef}
        >
          <BarChart
            data={data}
            layout="vertical"
            margin={{
              top: 5,
              right: 80,
              left: isMarketDashboard ? 30 : 30,
              bottom: 5
            }}
            width={isMarketDashboard ? 500 : 700}
            height={isMarketDashboard ? 300 : 400}
          >
            <XAxis type="number" hide />
            <YAxis
              dataKey={
                labelKey || (isMarketDashboard ? 'trader' : 'event_title')
              }
              type="category"
              width={isMarketDashboard ? 120 : isCategory ? 120 : 170}
              tick={(props) => {
                const { x, y, payload, index } = props;
                const item = data[index];
                const yAxisKey =
                  labelKey || (isMarketDashboard ? 'trader' : 'event_title');
                const labelValue =
                  (item[yAxisKey as keyof BarChartData] as string) || '';

                // Format long 0x or Anon addresses
                let displayValue = labelValue;
                if (
                  displayValue.length > 18 &&
                  (displayValue.startsWith('0x') ||
                    displayValue.startsWith('Anon'))
                ) {
                  displayValue = `${displayValue.slice(0, 4)}...${displayValue.slice(-4)}`;
                }

                const iconUrl = item.icon_url;
                const iconSize = 16;
                const textOffset = iconUrl ? iconSize + 4 : 0;

                const shouldLink =
                  (isMarketDashboard && item.trader_id) ||
                  (!isMarketDashboard && item.event_id);
                const linkHref =
                  isMarketDashboard && item.trader_id
                    ? `/traders/${item.trader_id}`
                    : !isMarketDashboard && item.event_id
                      ? `${item.event_id?.startsWith('tags/') ? '/' : '/markets/'}${item.event_id}`
                      : '#';

                const textProps = {
                  dy: 4,
                  textAnchor: 'end' as const,
                  fill: shouldLink ? '#191919' : '#374151',
                  fontSize: 12,
                  className: shouldLink
                    ? 'hover:fill-[#191919]/80 underline'
                    : ''
                };

                if (isMarketDashboard) {
                  const textElement = (
                    <text
                      x={-3 - textOffset}
                      y={0}
                      {...textProps}
                      data-title={labelValue}
                    >
                      {displayValue}
                    </text>
                  );

                  const clipPathId = `clipCircle-${index}`;

                  return (
                    <g transform={`translate(${x},${y})`}>
                      {iconUrl && (
                        <>
                          <defs>
                            <clipPath id={clipPathId}>
                              <circle
                                cx={-iconSize / 2 - 3}
                                cy={0}
                                r={iconSize / 2}
                              />
                            </clipPath>
                          </defs>
                          <image
                            href={iconUrl}
                            x={-iconSize - 3}
                            y={-(iconSize / 2)}
                            height={iconSize}
                            width={iconSize}
                            clipPath={`url(#${clipPathId})`}
                          />
                        </>
                      )}
                      {shouldLink ? (
                        <a href={linkHref}>{textElement}</a>
                      ) : (
                        textElement
                      )}
                    </g>
                  );
                } else {
                  const maxWidth = isCategory ? 20 : 30;
                  const lines = wrapText(displayValue, maxWidth);
                  const textElements = lines.map((line, i) => (
                    <text
                      key={i}
                      x={-3}
                      y={i * 16 - (lines.length - 1) * 8}
                      {...textProps}
                    >
                      {line}
                    </text>
                  ));

                  return (
                    <g transform={`translate(${x},${y})`}>
                      {shouldLink ? (
                        <a href={linkHref}>{textElements}</a>
                      ) : (
                        textElements
                      )}
                    </g>
                  );
                }
              }}
            />
            <Bar
              dataKey="value"
              fill={determineBarColor()}
              radius={[0, 4, 4, 0]}
              label={{
                position: 'right',
                fill: '#000000',
                fontSize: 12,
                formatter: (value: number) =>
                  isPercentage
                    ? `${Math.round(value)}%`
                    : `$${Math.round(value).toLocaleString()}`
              }}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
