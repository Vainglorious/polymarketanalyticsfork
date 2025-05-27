'use client';

import { TrendingUp, BarChart3, Users, ArrowRight } from 'lucide-react';
import CountUpAnimation from '@/components/ui/CountUpAnimation';
import { TextEffect } from '../text-effect';
import { TextLoop } from '@/components/ui/text-loop';
import { usePolymarketData } from '@/context/DataContext';
import Link from 'next/link';
import { motion } from 'framer-motion';

export function Home() {
  const { overallStatsQuery } = usePolymarketData();
  const {
    data: overallStats,
    isLoading: isLoadingOverallStats,
    isError: isErrorOverallStats
  } = overallStatsQuery(true);

  const MotionLink = motion.create(Link);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const item = {
    hidden: { y: 10, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="bg-[#1652f0]">
      <section className="w-full pt-6 pb-4 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative">
          <div className="text-center mb-6">
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="text-4xl md:text-5xl text-white font-bold mb-4 drop-shadow-sm"
            >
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
            </motion.div>

            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="flex flex-wrap justify-center items-center gap-2 md:gap-3 text-xs font-medium mb-5"
            >
              <motion.div variants={item}>
                <TextEffect
                  preset="fade-in-blur"
                  speedReveal={0.9}
                  speedSegment={0.3}
                  as="div"
                >
                  <div className="flex items-center gap-1 bg-blue/15 backdrop-blur-md px-3 py-1 rounded-full hover:bg-white/20 transition-colors shadow-lg border border-white/20">
                    <TrendingUp className="h-3 w-3 text-white" />
                    <span className="text-[10px] text-white uppercase">
                      Monitor Performance
                    </span>
                  </div>
                </TextEffect>
              </motion.div>

              <motion.div variants={item}>
                <TextEffect
                  preset="fade-in-blur"
                  speedReveal={0.9}
                  speedSegment={0.3}
                  delay={0.3}
                  as="div"
                >
                  <div className="flex items-center gap-1 bg-blue/15 backdrop-blur-md px-3 py-1 rounded-full hover:bg-white/20 transition-colors shadow-lg border border-white/20">
                    <BarChart3 className="h-3 w-3 text-white" />
                    <span className="text-[10px] text-white uppercase">
                      Complete History
                    </span>
                  </div>
                </TextEffect>
              </motion.div>

              <motion.div variants={item}>
                <TextEffect
                  preset="fade-in-blur"
                  speedReveal={0.9}
                  speedSegment={0.3}
                  delay={0.6}
                  as="div"
                >
                  <div className="flex items-center gap-1 bg-blue/15 backdrop-blur-md px-3 py-1 rounded-full hover:bg-white/20 transition-colors shadow-lg border border-white/20">
                    <Users className="h-3 w-3 text-white" />
                    <span className="text-[10px] text-white uppercase">
                      Updated Every 15 Minutes
                    </span>
                  </div>
                </TextEffect>
              </motion.div>
            </motion.div>
          </div>

          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-2 gap-4 md:gap-6 max-w-md mx-auto"
          >
            <MotionLink
              href="/traders"
              className="block group"
              whileHover={{
                scale: 1.03,
                transition: { duration: 0.2 }
              }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="h-[70px] md:h-[90px] mx-auto backdrop-blur-xl shadow-lg rounded-xl overflow-hidden relative transition-all duration-300 p-4 text-center border border-white/20 bg-white/15 flex flex-col justify-center">
                <div className="text-2xl md:text-3xl font-bold mb-1 text-white">
                  {isLoadingOverallStats ? (
                    <div className="h-8 w-20 mx-auto bg-white/10 animate-pulse rounded-lg" />
                  ) : isErrorOverallStats ? (
                    'Error'
                  ) : (
                    <CountUpAnimation
                      end={Number(overallStats?.trader_count || 0)}
                    />
                  )}
                </div>
                <div className="flex items-center justify-center gap-1 text-white/90 group-hover:text-white transition-colors">
                  <span className="text-sm font-medium">Traders</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </MotionLink>

            <MotionLink
              href="/markets"
              className="block group"
              whileHover={{
                scale: 1.03,
                transition: { duration: 0.2 }
              }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="h-[70px] md:h-[90px] mx-auto backdrop-blur-xl shadow-lg rounded-xl overflow-hidden relative transition-all duration-300 p-4 text-center border border-white/20 bg-white/15 flex flex-col justify-center">
                <div className="text-2xl md:text-3xl font-bold mb-1 text-white">
                  {isLoadingOverallStats ? (
                    <div className="h-8 w-20 mx-auto bg-white/10 animate-pulse rounded-lg" />
                  ) : isErrorOverallStats ? (
                    'Error'
                  ) : (
                    <CountUpAnimation
                      end={Number(overallStats?.market_count || 0)}
                    />
                  )}
                </div>
                <div className="flex items-center justify-center gap-1 text-white/90 group-hover:text-white transition-colors">
                  <span className="text-sm font-medium">Markets</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </MotionLink>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
