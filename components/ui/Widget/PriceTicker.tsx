'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';

interface PriceData {
  market_id: string;
  market_title: string;
  event_title: string;
  outcome_1_title: string;
  outcome_2_title: string;
  outcome_1_price: number;
  outcome_2_price: number;
  one_day_price_change: number;
  one_day_price_change_pct: number;
  event_icon: string;
  market_icon: string;
  event_tags: string | string[];
  event_start_date: string;
  event_end_date: string;
  market_volume: number;
}

interface PriceTickerProps {
  theme?: 'light' | 'dark';
  transparentBg?: boolean;
  showIcon?: boolean;
}

export function PriceTicker({
  theme = 'light',
  transparentBg = false,
  showIcon = true
}: PriceTickerProps) {
  const [prices, setPrices] = useState<PriceData[]>([]);
  const [loading, setLoading] = useState(true);

  // Helper function to format numbers with commas
  const formatNumber = (num: number, decimals: number = 1): string => {
    return num.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };

  // Fetch top 10 prices
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch('/api/home-prices?limit=10');
        const data = await response.json();
        setPrices(data.data || []);
      } catch (error) {
        console.error('Error fetching prices:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();
    // Refresh every 60 seconds
    const interval = setInterval(fetchPrices, 60000);
    return () => clearInterval(interval);
  }, []);

  // Fixed animation duration
  const animationDuration = 40;

  // Theme styles
  const themeStyles = {
    light: {
      bg: transparentBg ? 'transparent' : 'bg-white',
      text: 'text-gray-900',
      subtext: 'text-gray-600',
      border: 'border-gray-200',
      positive: 'text-green-600',
      negative: 'text-red-600'
    },
    dark: {
      bg: transparentBg ? 'transparent' : 'bg-gray-900',
      text: 'text-white',
      subtext: 'text-gray-400',
      border: 'border-gray-700',
      positive: 'text-green-400',
      negative: 'text-red-400'
    }
  }[theme];

  if (loading) {
    return (
      <div
        className={`h-16 flex items-center justify-center ${themeStyles.bg} ${themeStyles.border} border-y`}
      >
        <div className="animate-pulse flex items-center gap-4">
          <div
            className={`h-4 w-32 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'} rounded`}
          ></div>
          <div
            className={`h-4 w-24 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'} rounded`}
          ></div>
        </div>
      </div>
    );
  }

  if (prices.length === 0) {
    return null;
  }

  // Duplicate prices for seamless loop
  const duplicatedPrices = [...prices, ...prices];

  return (
    <div
      className={`relative overflow-hidden h-16 ${themeStyles.bg} ${themeStyles.border} border-y`}
    >
      {/* Powered by branding with gradient fade */}
      <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center">
        <Link
          href="https://polymarketanalytics.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center gap-2 px-4 pr-6 h-full ${themeStyles.bg} ${themeStyles.border} border-r relative hover:opacity-80 transition-opacity`}
        >
          {/* <span className={`text-xs ${themeStyles.subtext}`}>Powered by</span> */}
          <Image
            src="/polymarketanalytics.svg"
            alt="Polymarket Analytics"
            width={120}
            height={40}
            className={theme === 'dark' ? 'brightness-0 invert' : ''}
            priority
          />
          {/* Gradient fade on the right edge */}
          <div
            className={`absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-r ${
              theme === 'dark'
                ? 'from-transparent to-gray-900'
                : 'from-transparent to-white'
            } ${transparentBg ? 'opacity-0' : ''}`}
          />
        </Link>
      </div>

      <motion.div
        className="flex items-center h-full"
        animate={{
          x: [0, -50 * prices.length + '%']
        }}
        transition={{
          x: {
            duration: animationDuration,
            repeat: Infinity,
            ease: 'linear'
          }
        }}
        style={{ paddingLeft: '180px' }} // Back to original padding
      >
        {duplicatedPrices.map((price, index) => (
          <div
            key={`${price.market_id}-${index}`}
            className="flex items-center px-6 h-full whitespace-nowrap"
            style={{ minWidth: 'max-content' }}
          >
            {showIcon && price.event_icon && (
              <div className="relative w-8 h-8 mr-3 flex-shrink-0">
                <Image
                  src={price.event_icon}
                  alt={price.event_title}
                  fill
                  sizes="32px"
                  className="rounded-full object-cover"
                />
              </div>
            )}

            <div className="flex flex-col justify-center">
              <div className={`text-sm font-medium ${themeStyles.text}`}>
                {price.event_title.length > 50
                  ? price.event_title.substring(0, 50) + '...'
                  : price.event_title}
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className={themeStyles.subtext}>
                  {price.event_title === price.market_title
                    ? price.outcome_1_title
                    : price.market_title}
                  : {formatNumber(price.outcome_1_price * 100)}¢
                </span>
                <span
                  className={
                    price.one_day_price_change_pct > 0
                      ? themeStyles.positive
                      : price.one_day_price_change_pct < 0
                        ? themeStyles.negative
                        : themeStyles.subtext
                  }
                >
                  {price.one_day_price_change_pct > 0 ? '+' : ''}
                  {formatNumber(price.one_day_price_change_pct * 100)}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
