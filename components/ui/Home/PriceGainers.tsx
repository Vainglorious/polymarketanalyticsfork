'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePolymarketData } from '@/context/DataContext';

const formatPrice = (price: number) => {
  return price.toFixed(3);
};

const formatPriceChange = (change: number) => {
  const formatted =
    change > 0
      ? `+${(change * 100).toFixed(1)}%`
      : `${(change * 100).toFixed(1)}%`;
  return formatted;
};

export function PriceGainers() {
  const [selectedTag, setSelectedTag] = useState('All');
  const { priceChangesQuery } = usePolymarketData();
  const {
    data: priceChanges = [],
    isLoading,
    isError,
    error
  } = priceChangesQuery('gainers', selectedTag, true);

  // Animation variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemAnimation = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  const renderFilterButtons = () => (
    <div className="px-3 pt-3 pb-2 flex items-center space-x-2">
      {['All', 'Politics', 'Crypto', 'Sports'].map((tag) => (
        <button
          key={tag}
          onClick={() => setSelectedTag(tag)}
          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors
            ${
              selectedTag === tag
                ? 'bg-emerald-500 text-white'
                : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}
        >
          {tag}
        </button>
      ))}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {renderFilterButtons()}
        <div className="p-3 flex-grow">
          <div className="space-y-2 animate-pulse">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="bg-white/10 p-3 rounded-lg border border-white/10"
              >
                <div className="flex justify-between mb-2">
                  <div className="h-4 bg-white/20 rounded w-36"></div>
                  <div className="h-5 bg-emerald-500/20 rounded w-16"></div>
                </div>
                <div className="h-3 bg-white/20 rounded w-full mt-2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {renderFilterButtons()}
        <div className="p-3 flex-grow flex items-center justify-center">
          <p className="text-red-300 text-sm bg-red-500/10 px-4 py-2 rounded-lg border border-red-500/20">
            Error: {error ? (error as Error).message : 'Failed to load data'}
          </p>
        </div>
      </div>
    );
  }

  if (!priceChanges || priceChanges.length === 0) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {renderFilterButtons()}
        <div className="p-3 flex-grow flex items-center justify-center">
          <p className="text-white/80 text-sm bg-white/10 px-4 py-2 rounded-lg">
            {selectedTag === 'All'
              ? 'No price gainers found.'
              : `No price gainers found for "${selectedTag}".`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {renderFilterButtons()}
      <div className="p-3 flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent pb-3">
        <motion.div
          className="space-y-2"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <AnimatePresence>
            {priceChanges.map((item) => (
              <motion.div
                key={`${item.event_id}-${item.market_id}-${item.outcome}`}
                variants={itemAnimation}
                className="bg-white/10 p-3 rounded-lg border border-white/10 hover:bg-white/15 transition-colors hover:shadow-sm group"
                whileHover={{ scale: 1.02 }}
                layout
              >
                <Link
                  href={`/markets/${item.event_id}`}
                  className="flex justify-between mb-1.5 group/title"
                >
                  <div className="flex items-start overflow-hidden">
                    {item.icon ? (
                      <img
                        src={item.icon}
                        alt=""
                        className="w-4 h-4 rounded-full mr-1.5 flex-shrink-0 object-cover border border-white/20 mt-0.5"
                      />
                    ) : (
                      <div className="w-4 h-4 rounded-full mr-1.5 flex-shrink-0 bg-white/20 flex items-center justify-center mt-0.5">
                        <span className="text-[8px] text-white/70">icon</span>
                      </div>
                    )}
                    <span
                      className="text-sm font-medium text-white/90 line-clamp-2 group-hover/title:text-white transition-colors"
                      title={item.question}
                    >
                      {item.question}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded flex items-center flex-shrink-0 ml-2">
                    <ArrowUpCircle className="h-3 w-3 mr-1" />
                    {formatPriceChange(item.one_day_price_pct_change)}
                  </span>
                </Link>
                <div className="flex items-center mt-1.5">
                  <span
                    className="text-sm text-white/90 truncate leading-snug transition-colors bg-white/10 px-2 py-0.5 rounded mr-2 inline-block max-w-[70%]"
                    title={item.outcome}
                  >
                    {item.outcome}
                  </span>
                  <div className="ml-auto flex items-center">
                    <span className="text-xs text-white/70 mr-1">
                      Current Price:
                    </span>
                    <span className="text-xs font-semibold text-white">
                      ${formatPrice(item.outcome_price)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
