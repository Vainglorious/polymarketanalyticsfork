'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Clock } from 'lucide-react';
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

const getTimeRemaining = (endDate?: string) => {
  if (!endDate) return '';
  try {
    const end = new Date(endDate.replace(' ', 'T') + 'Z').getTime();
    const now = new Date().getTime();
    const distance = end - now;

    if (distance < 0) return 'Ended';

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
      (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    const mins = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  } catch (e) {
    return '';
  }
};

export function EndingSoonEvents() {
  const { homeEventsQuery } = usePolymarketData();
  const {
    data: allEvents = [],
    isLoading,
    isError,
    error
  } = homeEventsQuery('endingSoon', true);

  const [selectedTag, setSelectedTag] = useState('All');

  const filteredEvents = allEvents.filter((event) => {
    if (selectedTag === 'All') return true;
    if (!event.tags) return false;
    return event.tags.toLowerCase().includes(selectedTag.toLowerCase());
  });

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
    <div className="px-3 pt-2 pb-1 flex items-center space-x-2">
      {['All', 'Politics', 'Crypto', 'Sports'].map((tag) => (
        <button
          key={tag}
          onClick={() => setSelectedTag(tag)}
          className={`px-2.5 py-0.5 text-xs font-medium rounded-md transition-colors
            ${
              selectedTag === tag
                ? 'bg-red-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-gray-100 p-2.5 rounded-lg border border-gray-200"
              >
                <div className="flex justify-between mb-2">
                  <div className="flex items-center">
                    <div className="h-5 w-5 rounded-full bg-gray-200 mr-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-28"></div>
                  </div>
                  <div className="h-5 bg-red-500/20 rounded w-16"></div>
                </div>
                <div className="h-3 bg-gray-200 rounded w-full mt-2"></div>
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
          <p className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded-lg border border-red-200">
            Error:{' '}
            {error instanceof Error ? error.message : 'Failed to load data'}
          </p>
        </div>
      </div>
    );
  }

  if (!filteredEvents || filteredEvents.length === 0) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {renderFilterButtons()}
        <div className="p-3 flex-grow flex items-center justify-center">
          <p className="text-gray-700 text-sm bg-gray-100 px-4 py-2 rounded-lg">
            {selectedTag === 'All'
              ? 'No events ending soon.'
              : `No events for "${selectedTag}" ending soon.`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {renderFilterButtons()}
      <div className="p-2 flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent pb-2">
        <motion.div
          className="space-y-1.5"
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
                  className="block bg-gray-100 p-2 rounded-lg border border-gray-200 hover:bg-gray-150 transition-colors hover:shadow-sm"
                  prefetch={false}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center overflow-hidden">
                      {event.icon ? (
                        <img
                          src={event.icon}
                          alt=""
                          className="w-3.5 h-3.5 rounded-full mr-1.5 flex-shrink-0 object-cover border border-gray-300"
                        />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full mr-1.5 flex-shrink-0 bg-gray-200 flex items-center justify-center">
                          <span className="text-[7px] text-gray-600">icon</span>
                        </div>
                      )}
                      <h3
                        className="font-medium text-xs text-gray-800 line-clamp-1 group-hover:text-gray-900 transition-colors"
                        title={event.title}
                      >
                        {event.title}
                      </h3>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <p className="text-xs font-medium text-red-700 bg-red-100 px-1.5 py-0.5 rounded">
                        {formatVolume(event.volume)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center text-xs mt-1">
                    <div className="flex items-center bg-gray-100 px-1.5 py-0.5 rounded">
                      <Clock className="h-2.5 w-2.5 mr-1 text-gray-600" />
                      <span className="text-gray-700">
                        {getTimeRemaining(event.enddate)}
                      </span>
                    </div>
                    <div className="text-gray-500 ml-1.5 text-xs">
                      {formatDate(event.enddate)}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        {filteredEvents.length === 0 && selectedTag !== 'All' && (
          <div className="text-center text-gray-500 py-10">
            No events found for "{selectedTag}".
          </div>
        )}
      </div>
    </div>
  );
}
