'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';

interface Stats {
  traderCount: string;
  marketCount: string;
}

export function Home() {
  const [stats, setStats] = useState<Stats>({
    traderCount: '...',
    marketCount: '...'
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SITE_URL}/api/overall-counts`,
          {
            cache: 'no-store',
            headers: {
              'Cache-Control': 'no-cache',
              Pragma: 'no-cache'
            }
          }
        );
        if (!res.ok)
          throw new Error(`Network response was not ok: ${res.statusText}`);
        const data = await res.json();

        const formatNumber = (num: number) => {
          return num.toLocaleString('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
            useGrouping: true
          });
        };

        setStats({
          traderCount: formatNumber(Number(data.trader_count)),
          marketCount: formatNumber(Number(data.market_count))
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="w-full py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 sm:mb-6 text-orange-500">
              Track Every Trader & Market
            </h1>
            <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-8 text-xs sm:text-sm text-orange-300/70">
              <span>MONITOR PERFORMANCE</span>
              <span className="hidden sm:inline">•</span>
              <span>COMPLETE HISTORY</span>
              <span className="hidden sm:inline">•</span>
              <span>UPDATED HOURLY</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 max-w-2xl mx-auto">
            <Card className="bg-[#111] py-3 px-4 border border-orange-900/30 hover:border-orange-500/50 transition-colors text-center w-full max-w-[280px] mx-auto">
              <div className="text-3xl font-bold text-orange-500">
                {stats.traderCount}
              </div>
              <div className="text-xs text-orange-300/70">Traders Tracked</div>
            </Card>

            <Card className="bg-[#111] py-3 px-4 border border-orange-900/30 hover:border-orange-500/50 transition-colors text-center w-full max-w-[280px] mx-auto">
              <div className="text-3xl font-bold text-orange-500">
                {stats.marketCount}
              </div>
              <div className="text-xs text-orange-300/70">Markets Analyzed</div>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
