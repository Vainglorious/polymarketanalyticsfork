import React, { useState } from 'react';
import { Button } from '@/components/ui/Button/Button';
import { PriceData } from '@/utils/types';

interface PriceCardsTableProps {
  currentPrices: PriceData[];
  showAllMarkets: boolean;
  toggleShowAllMarkets: () => void;
}

interface PricesTableSortState {
  type: 'market' | 'price1' | 'change1' | 'price2' | 'change2' | null;
  direction: 'asc' | 'desc' | null;
}

export function PriceCardsTable({
  currentPrices,
  showAllMarkets,
  toggleShowAllMarkets
}: PriceCardsTableProps) {
  const [pricesTableSort, setPricesTableSort] = useState<PricesTableSortState>({
    type: 'price1',
    direction: 'desc'
  });

  return (
    <>
      <h2 className="text-2xl font-bold mb-4 text-gray-900">Current Prices</h2>
      <div className="mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[300px]"
                  >
                    <div className="flex items-center gap-2">
                      <span>Market</span>
                      <button
                        onClick={() => {
                          setPricesTableSort((current) => ({
                            type: 'market',
                            direction:
                              current.type !== 'market'
                                ? 'asc'
                                : current.direction === 'asc'
                                  ? 'desc'
                                  : null
                          }));
                        }}
                        className="rounded hover:bg-gray-200 p-1"
                      >
                        {pricesTableSort.type === 'market' && (
                          <>
                            {pricesTableSort.direction === 'asc' && '↑'}
                            {pricesTableSort.direction === 'desc' && '↓'}
                          </>
                        )}
                        {pricesTableSort.type !== 'market' && '↕'}
                      </button>
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-l border-gray-200"
                  >
                    Outcome
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <div className="flex items-center gap-2">
                      <span>Price</span>
                      <button
                        onClick={() => {
                          setPricesTableSort((current) => ({
                            type: 'price1',
                            direction:
                              current.type !== 'price1'
                                ? 'asc'
                                : current.direction === 'asc'
                                  ? 'desc'
                                  : null
                          }));
                        }}
                        className="rounded hover:bg-gray-200 p-1"
                      >
                        {pricesTableSort.type === 'price1' && (
                          <>
                            {pricesTableSort.direction === 'asc' && '↑'}
                            {pricesTableSort.direction === 'desc' && '↓'}
                          </>
                        )}
                        {pricesTableSort.type !== 'price1' && '↕'}
                      </button>
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <div className="flex items-center gap-2">
                      <span>24h Change</span>
                      <button
                        onClick={() => {
                          setPricesTableSort((current) => ({
                            type: 'change1',
                            direction:
                              current.type !== 'change1'
                                ? 'asc'
                                : current.direction === 'asc'
                                  ? 'desc'
                                  : null
                          }));
                        }}
                        className="rounded hover:bg-gray-200 p-1"
                      >
                        {pricesTableSort.type === 'change1' && (
                          <>
                            {pricesTableSort.direction === 'asc' && '↑'}
                            {pricesTableSort.direction === 'desc' && '↓'}
                          </>
                        )}
                        {pricesTableSort.type !== 'change1' && '↕'}
                      </button>
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-l border-gray-200"
                  >
                    Outcome
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <div className="flex items-center gap-2">
                      <span>Price</span>
                      <button
                        onClick={() => {
                          setPricesTableSort((current) => ({
                            type: 'price2',
                            direction:
                              current.type !== 'price2'
                                ? 'asc'
                                : current.direction === 'asc'
                                  ? 'desc'
                                  : null
                          }));
                        }}
                        className="rounded hover:bg-gray-200 p-1"
                      >
                        {pricesTableSort.type === 'price2' && (
                          <>
                            {pricesTableSort.direction === 'asc' && '↑'}
                            {pricesTableSort.direction === 'desc' && '↓'}
                          </>
                        )}
                        {pricesTableSort.type !== 'price2' && '↕'}
                      </button>
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <div className="flex items-center gap-2">
                      <span>24h Change</span>
                      <button
                        onClick={() => {
                          setPricesTableSort((current) => ({
                            type: 'change2',
                            direction:
                              current.type !== 'change2'
                                ? 'asc'
                                : current.direction === 'asc'
                                  ? 'desc'
                                  : null
                          }));
                        }}
                        className="rounded hover:bg-gray-200 p-1"
                      >
                        {pricesTableSort.type === 'change2' && (
                          <>
                            {pricesTableSort.direction === 'asc' && '↑'}
                            {pricesTableSort.direction === 'desc' && '↓'}
                          </>
                        )}
                        {pricesTableSort.type !== 'change2' && '↕'}
                      </button>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {Object.entries(
                  currentPrices.reduce(
                    (acc: { [key: string]: any[] }, price) => {
                      if (!acc[price.sub_market]) {
                        acc[price.sub_market] = [];
                      }
                      acc[price.sub_market].push(price);
                      return acc;
                    },
                    {}
                  )
                )
                  .sort((a, b) => {
                    // Sort outcomes first to ensure consistent comparison
                    const aPrices = [...a[1]].sort((p1, p2) => {
                      const p1Lower = p1.outcome.toLowerCase();
                      const p2Lower = p2.outcome.toLowerCase();
                      const yesPatterns = ['yes', 'true', '1'];
                      const p1IsYes = yesPatterns.some((pattern) =>
                        p1Lower.includes(pattern)
                      );
                      const p2IsYes = yesPatterns.some((pattern) =>
                        p2Lower.includes(pattern)
                      );
                      return p1IsYes ? -1 : 1;
                    });
                    const bPrices = [...b[1]].sort((p1, p2) => {
                      const p1Lower = p1.outcome.toLowerCase();
                      const p2Lower = p2.outcome.toLowerCase();
                      const yesPatterns = ['yes', 'true', '1'];
                      const p1IsYes = yesPatterns.some((pattern) =>
                        p1Lower.includes(pattern)
                      );
                      const p2IsYes = yesPatterns.some((pattern) =>
                        p2Lower.includes(pattern)
                      );
                      return p1IsYes ? -1 : 1;
                    });

                    // Sort by market name
                    if (pricesTableSort.type === 'market') {
                      return pricesTableSort.direction === 'asc'
                        ? a[0].localeCompare(b[0])
                        : b[0].localeCompare(a[0]);
                    }
                    // Sort by first outcome price
                    if (pricesTableSort.type === 'price1') {
                      const priceA = aPrices[0]?.latest_price || 0;
                      const priceB = bPrices[0]?.latest_price || 0;
                      return pricesTableSort.direction === 'asc'
                        ? priceA - priceB
                        : priceB - priceA;
                    }
                    // Sort by first outcome change
                    if (pricesTableSort.type === 'change1') {
                      const changeA = aPrices[0]?.pct_change_24h || 0;
                      const changeB = bPrices[0]?.pct_change_24h || 0;
                      return pricesTableSort.direction === 'asc'
                        ? changeA - changeB
                        : changeB - changeA;
                    }
                    // Sort by second outcome price
                    if (pricesTableSort.type === 'price2') {
                      const priceA = aPrices[1]?.latest_price || 0;
                      const priceB = bPrices[1]?.latest_price || 0;
                      return pricesTableSort.direction === 'asc'
                        ? priceA - priceB
                        : priceB - priceA;
                    }
                    // Sort by second outcome change
                    if (pricesTableSort.type === 'change2') {
                      const changeA = aPrices[1]?.pct_change_24h || 0;
                      const changeB = bPrices[1]?.pct_change_24h || 0;
                      return pricesTableSort.direction === 'asc'
                        ? changeA - changeB
                        : changeB - changeA;
                    }
                    // Default sort by first outcome price descending
                    const priceA = aPrices[0]?.latest_price || 0;
                    const priceB = bPrices[0]?.latest_price || 0;
                    return priceB - priceA;
                  })
                  .slice(0, showAllMarkets ? undefined : 5)
                  .map(([subMarket, prices]) => {
                    // Sort outcomes so similar outcomes appear on the same side
                    const sortedPrices = [...prices].sort((a, b) => {
                      const aLower = a.outcome.toLowerCase();
                      const bLower = b.outcome.toLowerCase();
                      // Common binary outcomes to check
                      const yesPatterns = ['yes', 'true', '1'];
                      const noPatterns = ['no', 'false', '0'];

                      // Check if outcome matches yes/no patterns
                      const aIsYes = yesPatterns.some((pattern) =>
                        aLower.includes(pattern)
                      );
                      const aIsNo = noPatterns.some((pattern) =>
                        aLower.includes(pattern)
                      );
                      const bIsYes = yesPatterns.some((pattern) =>
                        bLower.includes(pattern)
                      );
                      const bIsNo = noPatterns.some((pattern) =>
                        bLower.includes(pattern)
                      );

                      // If both match patterns, sort yes first
                      if ((aIsYes || aIsNo) && (bIsYes || bIsNo)) {
                        return aIsYes ? -1 : 1;
                      }

                      // If only one matches, put it first
                      if (aIsYes || aIsNo) return -1;
                      if (bIsYes || bIsNo) return 1;

                      // Default to alphabetical sorting
                      return aLower.localeCompare(bLower);
                    });

                    return (
                      <tr key={subMarket} className="hover:bg-gray-50">
                        <td className="px-4 py-4 text-sm text-gray-900">
                          <div className="flex items-center gap-2">
                            {sortedPrices[0]?.icon && (
                              <img
                                src={sortedPrices[0].icon}
                                alt={subMarket}
                                className="h-4 w-4 rounded-full"
                              />
                            )}
                            <span className="font-medium">{subMarket}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600 border-l border-gray-200">
                          {sortedPrices[0]?.outcome}
                        </td>
                        <td className="px-4 py-4 text-sm relative overflow-hidden">
                          <div
                            className="absolute inset-0 transition-colors"
                            style={{
                              backgroundColor: `#1652f0`,
                              opacity:
                                (sortedPrices[0]?.latest_price || 0) * 0.15
                            }}
                          />
                          <span className="relative font-semibold text-gray-900 tabular-nums">
                            {sortedPrices[0]?.latest_price < 1
                              ? (sortedPrices[0]?.latest_price * 100).toFixed(
                                  1
                                ) + '¢'
                              : '$' + sortedPrices[0]?.latest_price.toFixed(3)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <div
                            className={`text-xs font-medium px-2 py-0.5 rounded-full w-fit ${
                              sortedPrices[0]?.pct_change_24h >= 0
                                ? 'text-green-700 bg-green-50'
                                : 'text-red-700 bg-red-50'
                            }`}
                          >
                            {sortedPrices[0]?.pct_change_24h >= 0 ? '+' : ''}
                            {sortedPrices[0]?.pct_change_24h.toLocaleString(
                              'en-US',
                              {
                                minimumFractionDigits: 1,
                                maximumFractionDigits: 1
                              }
                            )}
                            %
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600 border-l border-gray-200">
                          {sortedPrices[1]?.outcome}
                        </td>
                        <td className="px-4 py-4 text-sm relative overflow-hidden">
                          <div
                            className="absolute inset-0 transition-colors"
                            style={{
                              backgroundColor: `#1652f0`,
                              opacity:
                                (sortedPrices[1]?.latest_price || 0) * 0.15
                            }}
                          />
                          <span className="relative font-semibold text-gray-900 tabular-nums">
                            {sortedPrices[1]?.latest_price < 1
                              ? (sortedPrices[1]?.latest_price * 100).toFixed(
                                  1
                                ) + '¢'
                              : '$' + sortedPrices[1]?.latest_price.toFixed(3)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <div
                            className={`text-xs font-medium px-2 py-0.5 rounded-full w-fit ${
                              sortedPrices[1]?.pct_change_24h >= 0
                                ? 'text-green-700 bg-green-50'
                                : 'text-red-700 bg-red-50'
                            }`}
                          >
                            {sortedPrices[1]?.pct_change_24h >= 0 ? '+' : ''}
                            {sortedPrices[1]?.pct_change_24h.toLocaleString(
                              'en-US',
                              {
                                minimumFractionDigits: 1,
                                maximumFractionDigits: 1
                              }
                            )}
                            %
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
        {Object.keys(
          currentPrices.reduce((acc: { [key: string]: any[] }, price) => {
            if (!acc[price.sub_market]) {
              acc[price.sub_market] = [];
            }
            acc[price.sub_market].push(price);
            return acc;
          }, {})
        ).length > 5 && (
          <div className="mt-4 flex justify-center">
            <Button
              onClick={toggleShowAllMarkets}
              className="bg-[#1652f0] text-white hover:bg-[#1652f0]/90 text-xs px-3 py-1.5 rounded-full"
            >
              {showAllMarkets ? '- Show Less Markets' : '+ Show More Markets'}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
