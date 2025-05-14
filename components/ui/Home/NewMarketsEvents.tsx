'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Sparkles, Calendar, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePolymarketData } from '@/context/DataContext';

const formatVolume = (volume: number) => {
  if (volume >= 1000000) {
    return `$${(volume / 1000000).toFixed(1)}M`;
  }
  if (volume >= 1000) {
    return `$${(volume / 1000).toFixed(1)}K`;
  }
  return `$${volume.toFixed(0)}`;
};

const formatDate = (dateString?: string) => {
  if (!dateString) return '';
  try {
    // Ensure the date string is parsed as UTC
    const date = new Date(dateString.replace(' ', 'T') + 'Z');
    if (isNaN(date.getTime())) return 'Invalid Date';
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  } catch (e) {
    return 'Invalid Date';
  }
};

// Calculate how recently the market was created
const getTimeAgo = (startDate?: string) => {
  if (!startDate) return '';

  try {
    // Ensure the date string is parsed as UTC
    const start = new Date(startDate.replace(' ', 'T') + 'Z').getTime();
    const now = new Date().getTime();
    const elapsed = now - start;

    // Convert to appropriate units
    const minutes = Math.floor(elapsed / (1000 * 60));
    const hours = Math.floor(elapsed / (1000 * 60 * 60));
    const days = Math.floor(elapsed / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return `${minutes}m ago`;
  } catch (e) {
    return '';
  }
};

export function NewMarketsEvents() {
  const { homeEventsQuery } = usePolymarketData();
  const {
    data: allEvents = [],
    isLoading,
    isError,
    error
  } = homeEventsQuery('newMarkets', true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedTag, setSelectedTag] = useState('All');

  useEffect(() => {
    // Update the time every minute
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // Filter events based on selected tag
  const filteredEvents = allEvents.filter((event) => {
    if (selectedTag === 'All') return true;
    if (!event.tags) return false;
    return event.tags.toLowerCase().includes(selectedTag.toLowerCase());
  });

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

  // Card height for consistency
  const cardHeight = 'h-[420px]';

  const renderFilterButtons = () => (
    <div className="px-3 pt-2 pb-1 flex items-center space-x-2">
      {['All', 'Politics', 'Crypto', 'Sports'].map((tag) => (
        <button
          key={tag}
          onClick={() => setSelectedTag(tag)}
          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors
            ${
              selectedTag === tag
                ? 'bg-blue-500 text-white'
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
      <div
        className={`${cardHeight} bg-blue-900 text-white rounded-xl shadow-lg border border-blue-800/50 flex flex-col h-full overflow-hidden`}
      >
        <div className="bg-blue-900 px-3 py-2 border-b border-blue-800/50">
          <h2 className="text-base font-semibold flex items-center">
            <div className="bg-purple-500/20 p-1 rounded-full mr-2">
              <Sparkles className="text-purple-400 h-4 w-4" />
            </div>
            Recently Started
          </h2>
        </div>
        {renderFilterButtons()}
        <div className="p-3 flex-grow">
          <div className="space-y-2 animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-white/10 p-3 rounded-lg border border-white/10"
              >
                <div className="flex justify-between mb-2">
                  <div className="flex items-center">
                    <div className="h-5 w-5 rounded-full bg-white/20 mr-2"></div>
                    <div className="h-4 bg-white/20 rounded w-28"></div>
                  </div>
                  <div className="h-5 bg-purple-500/20 rounded w-16"></div>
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
      <div
        className={`${cardHeight} bg-blue-900 text-white rounded-xl shadow-lg border border-blue-800/50 flex flex-col h-full overflow-hidden`}
      >
        <div className="bg-blue-900 px-3 py-2 border-b border-blue-800/50">
          <h2 className="text-base font-semibold flex items-center">
            <div className="bg-purple-500/20 p-1 rounded-full mr-2">
              <Sparkles className="text-purple-400 h-4 w-4" />
            </div>
            Recently Started
          </h2>
        </div>
        {renderFilterButtons()}
        <div className="p-3 flex-grow flex items-center justify-center">
          <p className="text-red-300 text-sm bg-red-500/10 px-4 py-2 rounded-lg border border-red-500/20">
            Error:{' '}
            {error instanceof Error ? error.message : 'Failed to load data'}
          </p>
        </div>
      </div>
    );
  }

  if (!filteredEvents || filteredEvents.length === 0) {
    return (
      <div
        className={`${cardHeight} bg-blue-900 text-white rounded-xl shadow-lg border border-blue-800/50 flex flex-col h-full overflow-hidden`}
      >
        <div className="bg-blue-900 px-3 py-2 border-b border-blue-800/50">
          <h2 className="text-base font-semibold flex items-center">
            <div className="bg-purple-500/20 p-1 rounded-full mr-2">
              <Sparkles className="text-purple-400 h-4 w-4" />
            </div>
            Recently Started
          </h2>
        </div>
        {renderFilterButtons()}
        <div className="p-3 flex-grow flex items-center justify-center">
          <p className="text-white/80 text-sm bg-white/10 px-4 py-2 rounded-lg">
            No new markets recently.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${cardHeight} bg-blue-900 text-white rounded-xl shadow-lg border border-blue-800/50 flex flex-col h-full overflow-hidden`}
    >
      <div className="bg-blue-900 px-3 py-2 border-b border-blue-800/50">
        <h2 className="text-base font-semibold flex items-center">
          <div className="bg-purple-500/20 p-1 rounded-full mr-2">
            <Sparkles className="text-purple-400 h-4 w-4" />
          </div>
          Recently Started
        </h2>
        <p className="text-xs text-white/70 mt-0.5 pl-7">
          Events Started in Past 24 hrs with Volume
        </p>
      </div>
      {renderFilterButtons()}
      <div className="p-3 flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent pb-3">
        <motion.div
          className="space-y-2"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <AnimatePresence>
            {filteredEvents.map((event) => (
              <motion.div
                key={event.event_id}
                variants={itemAnimation}
                whileHover={{ scale: 1.02 }}
                className="group relative"
                layout
              >
                <Link
                  href={`/markets/${event.event_id}`}
                  className="block bg-white/10 p-3 rounded-lg border border-white/10 hover:bg-white/15 transition-colors hover:shadow-sm"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center overflow-hidden">
                      {event.icon ? (
                        <img
                          src={event.icon}
                          alt=""
                          className="w-4 h-4 rounded-full mr-1.5 flex-shrink-0 object-cover border border-white/20"
                        />
                      ) : (
                        <div className="w-4 h-4 rounded-full mr-1.5 flex-shrink-0 bg-white/20 flex items-center justify-center">
                          <span className="text-[8px] text-white/70">icon</span>
                        </div>
                      )}
                      <h3
                        className="font-medium text-sm text-white/90 line-clamp-2 group-hover:text-white transition-colors"
                        title={event.title}
                      >
                        {event.title}
                      </h3>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <p className="text-sm font-medium text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded">
                        {formatVolume(event.volume)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center text-xs mt-1.5">
                    <div className="flex items-center bg-white/10 px-2 py-0.5 rounded">
                      <Calendar className="h-3 w-3 mr-1 text-white/70" />
                      <span className="text-white/80">
                        {getTimeAgo(event.startdate)}
                      </span>
                    </div>
                    <div className="text-white/60 ml-2 text-xs">
                      {formatDate(event.startdate)}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        {filteredEvents.length === 0 && selectedTag !== 'All' && (
          <div className="text-center text-white/60 py-10">
            No events found for "{selectedTag}".
          </div>
        )}
      </div>
    </div>
  );
}
