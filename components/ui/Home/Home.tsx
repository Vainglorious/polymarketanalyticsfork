'use client';

import { Card } from '@/components/ui/card';
import { CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { TrendingUp, BarChart3, Users } from 'lucide-react';
import CountUpAnimation from '@/components/ui/CountUpAnimation';
import { TextEffect } from '../text-effect';
import { TextLoop } from '@/components/ui/text-loop';
import { usePolymarketData } from '@/context/DataContext';

export function Home() {
  const { overallStatsQuery } = usePolymarketData();
  const {
    data: overallStats,
    isLoading: isLoadingOverallStats,
    isError: isErrorOverallStats
  } = overallStatsQuery;

  return (
    <section className="w-full py-12 px-4 sm:px-6 lg:px-8 bg-primary relative overflow-hidden">
      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-8">
          <div className="text-6xl text-card font-bold mb-6">
            <TextEffect per="char" preset="fade" as="div">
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
                <span> Market</span>
                <span> Trader</span>
              </TextLoop>
            </TextEffect>
          </div>

          <div className="flex justify-center gap-6 text-sm font-medium text-muted">
            <span className="flex items-center gap-2">
              <TextEffect
                preset="fade-in-blur"
                speedReveal={0.9}
                speedSegment={0.3}
              >
                <TrendingUp className="h-4 w-4 text-muted" />
              </TextEffect>
              <TextEffect
                preset="fade-in-blur"
                speedReveal={1.1}
                speedSegment={0.3}
              >
                MONITOR PERFORMANCE
              </TextEffect>
            </span>
            <TextEffect
              preset="fade-in-blur"
              speedReveal={0.9}
              speedSegment={0.3}
            >
              <span className="text-muted/20">•</span>
            </TextEffect>
            <TextEffect
              preset="fade-in-blur"
              speedReveal={1}
              speedSegment={0.3}
              delay={0.3}
            >
              <span className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-muted" />
                COMPLETE HISTORY
              </span>
            </TextEffect>
            <TextEffect
              preset="fade-in-blur"
              speedReveal={1}
              speedSegment={0.3}
              delay={0.7}
            >
              <span className="text-muted/20">•</span>
            </TextEffect>
            <TextEffect
              preset="fade-in-blur"
              speedReveal={1}
              speedSegment={0.3}
              delay={0.8}
            >
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted" />
                UPDATED EVERY 5 MINUTES
              </span>
            </TextEffect>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 max-w-2xl mx-auto">
          <Card className="bg-card/85 backdrop-blur-xl border-border/5 rounded-2xl overflow-hidden relative group hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500">
            <CardHeader>
              <CardTitle className="text-5xl font-bold text-center bg-gradient-to-b from-foreground to-foreground/80 bg-clip-text text-primary flex justify-center items-baseline gap-2">
                {isLoadingOverallStats ? (
                  <div className="h-12 w-20 bg-muted/20 animate-pulse rounded-lg" />
                ) : isErrorOverallStats ? (
                  'Error'
                ) : (
                  <CountUpAnimation
                    end={Number(overallStats?.trader_count || 0)}
                  />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <span className="text-muted-foreground font-medium">
                Traders Tracked
              </span>
              {/* <div className="mt-2 text-sm text-muted-foreground/60">
                {isLoadingOverallStats ? 'Loading...' : isErrorOverallStats ? 'Failed to update' : 'Updated 5 minutes ago'}
              </div> */}
            </CardContent>
          </Card>
          <Card className="bg-card/85 backdrop-blur-xl border-border/5 rounded-2xl overflow-hidden relative group hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500">
            <CardHeader>
              <CardTitle className="text-5xl font-bold text-center bg-gradient-to-b from-foreground to-foreground/80 bg-clip-text text-primary flex justify-center items-baseline gap-2">
                {isLoadingOverallStats ? (
                  <div className="h-12 w-20 bg-muted/20 animate-pulse rounded-lg" />
                ) : isErrorOverallStats ? (
                  'Error'
                ) : (
                  <CountUpAnimation
                    end={Number(overallStats?.market_count || 0)}
                  />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <span className="text-muted-foreground font-medium">
                Markets Analyzed
              </span>
              {/* <div className="mt-2 text-sm text-muted-foreground/60">
                {isLoadingOverallStats ? 'Loading...' : isErrorOverallStats ? 'Failed to update' : 'Live tracking enabled'}
              </div> */}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
