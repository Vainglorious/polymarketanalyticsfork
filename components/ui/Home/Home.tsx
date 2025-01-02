'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Citations } from '@/components/ui/Citations';
import { Button } from '@/components/ui/Button/Button';
import { useEffect, useState } from 'react';

interface Counts {
  traderCount: string | number;
  marketCount: string | number;
}

export function Home() {
  const [counts, setCounts] = useState<Counts>({
    traderCount: '...',
    marketCount: '...'
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SITE_URL}/api/overall-counts`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json'
            },
            cache: 'no-store'
          }
        );
        if (!res.ok) {
          throw new Error(`Network response was not ok: ${res.statusText}`);
        }
        const data = await res.json();
        setCounts({
          traderCount: data.trader_count,
          marketCount: data.market_count
        });
      } catch (error) {
        console.error('Error fetching counts:', error);
      }
    };

    fetchCounts();
  }, []); // Empty dependency array means this only runs once on mount

  return (
    <main>
      <section
        className="flex-grow"
        style={{ backgroundColor: '#060759' }}
        aria-label="Hero section"
      >
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6">
              <div className="flex flex-col">
                <h1 className="text-5xl text-white mb-2 sm:mb-0 font-display">
                  Polymarket Analytics
                </h1>
                <p className="text-xl text-muted-foreground font-light my-4 text-white">
                  Your comprehensive platform for analyzing Polymarket trading
                  data
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Citations />

      <section className="flex-grow" aria-label="Features section">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="hover:shadow-lg transition-shadow bg-[#f8fafc]">
                <CardHeader className="flex flex-col items-center">
                  <h3
                    className="mb-4 flex items-center justify-center text-5xl font-bold"
                    style={{ color: '#060759' }}
                    aria-hidden="true"
                  >
                    {counts.traderCount === '...'
                      ? ''
                      : Number(counts.traderCount).toLocaleString()}
                  </h3>
                  <CardTitle>Traders</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <p className="text-center text-muted-foreground mb-6">
                    Track top traders, analyze their performance, and view
                    detailed trading histories and statistics.
                  </p>
                  <Link href="/traders" className="no-underline">
                    <Button
                      className="flex items-center gap-2 text-[#e5e5e5] hover:bg-[#050648]"
                      style={{ backgroundColor: '#060759' }}
                      aria-label="View traders analytics"
                    >
                      View Traders
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow bg-[#f8fafc]">
                <CardHeader className="flex flex-col items-center">
                  <h3
                    className="mb-4 flex items-center justify-center text-5xl font-bold"
                    style={{ color: '#060759' }}
                    aria-hidden="true"
                  >
                    {counts.marketCount === '...'
                      ? ''
                      : Number(counts.marketCount).toLocaleString()}
                  </h3>
                  <CardTitle>Markets</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <p className="text-center text-muted-foreground mb-6">
                    Explore active and historical markets, monitor market
                    performance, and discover trading opportunities.
                  </p>
                  <Link href="/markets" className="no-underline">
                    <Button
                      className="flex items-center gap-2 text-[#e5e5e5] hover:bg-[#050648]"
                      style={{ backgroundColor: '#060759' }}
                      aria-label="View market analytics"
                    >
                      View Markets
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow bg-[#f8fafc]">
                <CardHeader className="flex flex-col items-center">
                  <h3
                    className="mb-4 flex items-center justify-center text-5xl font-bold"
                    style={{ color: '#060759' }}
                    aria-hidden="true"
                  >
                    13
                  </h3>
                  <CardTitle className="font-thin">Tools</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <p className="text-center text-muted-foreground mb-6">
                    Access powerful analytics tools, market insights, and
                    trading performance metrics.
                  </p>
                  <Link href="/tools" className="no-underline">
                    <Button
                      className="flex items-center gap-2 text-[#e5e5e5] hover:bg-[#050648]"
                      style={{ backgroundColor: '#060759' }}
                      aria-label="View analytics tools"
                    >
                      View Tools
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
