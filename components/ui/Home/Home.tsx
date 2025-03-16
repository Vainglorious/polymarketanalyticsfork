'use client';

import { Card } from '@/components/ui/card';
import { CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { TrendingUp, BarChart3, Users, ArrowRight } from 'lucide-react';
import CountUpAnimation from '@/components/ui/CountUpAnimation';
import { TextEffect } from '../text-effect';
import { TextLoop } from '@/components/ui/text-loop';
import { usePolymarketData } from '@/context/DataContext';
import Link from 'next/link';

export function Home() {
  const { overallStatsQuery } = usePolymarketData();
  const {
    data: overallStats,
    isLoading: isLoadingOverallStats,
    isError: isErrorOverallStats
  } = overallStatsQuery;

  return (
    <section className="w-full py-12 px-4 sm:px-6 lg:px-8 bg-blue-600 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden opacity-10">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/20 blur-3xl"></div>
        <div className="absolute top-1/2 -left-24 w-80 h-80 rounded-full bg-white/20 blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-10">
          <div className="md:text-6xl text-4xl text-white font-bold mb-6">
            <TextEffect per="char" preset="fade">
              Track Every{' '}
              <TextLoop
                interval={3}
                transition={{
                  type: 'spring',
                  stiffness: 900,
                  damping: 80,
                  mass: 10
                }}
                variants={{
                  initial: {
                    y: 20,
                    rotateX: 90,
                    opacity: 0,
                    filter: 'blur(8px)',
                    willChange: 'transform, opacity, filter'
                  },
                  animate: {
                    y: 0,
                    rotateX: 0,
                    opacity: 1,
                    filter: 'blur(0px)',
                    transition: {
                      filter: { duration: 0.2 }
                    }
                  },
                  exit: {
                    y: -20,
                    rotateX: -90,
                    opacity: 0,
                    filter: 'blur(8px)',
                    transition: {
                      filter: { duration: 0.1 }
                    }
                  }
                }}
              >
                <span className="text-white"> Market</span>
                <span className="text-white"> Trader</span>
              </TextLoop>
            </TextEffect>
          </div>

          <div className="grid grid-cols-2 gap-2 md:flex md:flex-row justify-center items-center md:gap-5 md:text-sm text-xs font-medium text-white/90 py-1 my-1 text-center">
            <div>
              <TextEffect
                preset="fade-in-blur"
                speedReveal={0.9}
                speedSegment={0.3}
                as="div"
              >
                <div className="flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm hover:bg-white/15 transition-colors">
                  <TrendingUp className="h-3.5 w-3.5 text-white" />
                  <span className="text-[10px] md:text-xs text-white">
                    MONITOR PERFORMANCE
                  </span>
                </div>
              </TextEffect>
            </div>

            <div>
              <TextEffect
                preset="fade-in-blur"
                speedReveal={0.9}
                speedSegment={0.3}
                delay={0.3}
                as="div"
              >
                <div className="flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm hover:bg-white/15 transition-colors">
                  <BarChart3 className="h-3.5 w-3.5 text-white" />
                  <span className="text-[10px] md:text-xs text-white">
                    COMPLETE HISTORY
                  </span>
                </div>
              </TextEffect>
            </div>

            <div className="col-span-2 mx-auto mt-2 md:mt-0 md:mx-0">
              <TextEffect
                preset="fade-in-blur"
                speedReveal={0.9}
                speedSegment={0.3}
                delay={0.8}
                as="div"
              >
                <div className="flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm hover:bg-white/15 transition-colors">
                  <Users className="h-3.5 w-3.5 text-white" />
                  <span className="text-[10px] md:text-xs text-white">
                    UPDATED EVERY 5 MINUTES
                  </span>
                </div>
              </TextEffect>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-2 gap-3 md:gap-8 md:mt-8 max-w-xl mx-auto">
          <Link href="/traders" className="block group">
            <div className="max-w-[150px] md:max-w-full mx-auto bg-white/95 backdrop-blur-xl shadow-lg text-foreground rounded-xl md:rounded-2xl overflow-hidden relative group-hover:shadow-xl group-hover:translate-y-[-2px] transition-all duration-300 p-3 md:p-4 text-center border border-white/20">
              <div className="text-2xl md:text-4xl font-bold mb-1 md:mb-2 text-blue-600">
                {isLoadingOverallStats ? (
                  <div className="h-8 md:h-12 w-16 md:w-20 mx-auto bg-gray-100 animate-pulse rounded-lg" />
                ) : isErrorOverallStats ? (
                  'Error'
                ) : (
                  <CountUpAnimation
                    end={Number(overallStats?.trader_count || 0)}
                  />
                )}
              </div>
              <div className="flex items-center justify-center gap-1 text-blue-600 group-hover:text-blue-700 transition-colors">
                <span className="text-sm md:text-base font-medium">
                  Traders
                </span>
                <ArrowRight className="h-3 w-3 md:h-4 md:w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>

          <Link href="/markets" className="block group">
            <div className="max-w-[150px] md:max-w-full mx-auto bg-white/95 backdrop-blur-xl shadow-lg text-foreground rounded-xl md:rounded-2xl overflow-hidden relative group-hover:shadow-xl group-hover:translate-y-[-2px] transition-all duration-300 p-3 md:p-4 text-center border border-white/20">
              <div className="text-2xl md:text-4xl font-bold mb-1 md:mb-2 text-blue-600">
                {isLoadingOverallStats ? (
                  <div className="h-8 md:h-12 w-16 md:w-20 mx-auto bg-gray-100 animate-pulse rounded-lg" />
                ) : isErrorOverallStats ? (
                  'Error'
                ) : (
                  <CountUpAnimation
                    end={Number(overallStats?.market_count || 0)}
                  />
                )}
              </div>
              <div className="flex items-center justify-center gap-1 text-blue-600 group-hover:text-blue-700 transition-colors">
                <span className="text-sm md:text-base font-medium">
                  Markets
                </span>
                <ArrowRight className="h-3 w-3 md:h-4 md:w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
