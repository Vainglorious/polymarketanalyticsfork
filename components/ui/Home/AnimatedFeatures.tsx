'use client';

import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import Link from 'next/link';
import {
  Users,
  SearchIcon,
  Activity,
  Briefcase,
  ArrowUpRight
} from 'lucide-react';

export function AnimatedFeatures() {
  const [ref1, inView1] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const [ref2, inView2] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const [ref3, inView3] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const [ref4, inView4] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const imageVariants = {
    hidden: {
      opacity: 0,
      y: 60,
      scale: 0.8
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.8,
        ease: [0.25, 0.46, 0.45, 0.94] as const
      }
    }
  };

  const imageVariantsLeft = {
    hidden: {
      opacity: 0,
      x: -60,
      y: 30,
      scale: 0.9
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.8,
        ease: [0.25, 0.46, 0.45, 0.94] as const
      }
    }
  };

  const imageVariantsRight = {
    hidden: {
      opacity: 0,
      x: 60,
      y: 30,
      scale: 0.9
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.8,
        ease: [0.25, 0.46, 0.45, 0.94] as const
      }
    }
  };

  const textVariants = {
    hidden: {
      opacity: 0,
      y: 30
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        delay: 0.2,
        ease: [0.25, 0.46, 0.45, 0.94] as const
      }
    }
  };

  return (
    <div className="space-y-20">
      {/* Feature 1: Browse Traders */}
      <div
        ref={ref1}
        className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
      >
        <motion.div
          className="order-2 lg:order-1"
          variants={imageVariantsLeft}
          initial="hidden"
          animate={inView1 ? 'visible' : 'hidden'}
        >
          <div className="bg-gray-100 rounded-lg p-1">
            <img
              src="/screenshots/traders-dashboard.png"
              alt="Traders Dashboard"
              className="rounded-lg shadow-xl w-full"
            />
          </div>
        </motion.div>
        <motion.div
          className="order-1 lg:order-2"
          variants={textVariants}
          initial="hidden"
          animate={inView1 ? 'visible' : 'hidden'}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-off-black p-3 rounded-lg">
              <Users className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              Browse Top Traders
            </h3>
          </div>
          <p className="text-lg text-gray-600 mb-6">
            Discover and follow the most successful traders on Polymarket. View
            detailed performance metrics, profit/loss history, and trading
            patterns. Filter by categories like Politics, Crypto, and Sports to
            find specialists in your areas of interest.
          </p>
          <Link
            href="/traders"
            className="inline-flex items-center text-off-black hover:text-off-black font-medium"
          >
            Explore Traders
            <ArrowUpRight className="ml-1 h-4 w-4" />
          </Link>
        </motion.div>
      </div>

      {/* Feature 2: Search Markets */}
      <div
        ref={ref2}
        className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
      >
        <motion.div
          variants={textVariants}
          initial="hidden"
          animate={inView2 ? 'visible' : 'hidden'}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-off-black p-3 rounded-lg">
              <SearchIcon className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">Search Markets</h3>
          </div>
          <p className="text-lg text-gray-600 mb-6">
            Search across thousands of prediction markets with our powerful
            search engine. Compare markets from both Polymarket and Kalshi in
            one unified view. Find arbitrage opportunities and track price
            movements in real-time.
          </p>
          <Link
            href="/search"
            className="inline-flex items-center text-off-black hover:text-off-black font-medium"
          >
            Search Markets
            <ArrowUpRight className="ml-1 h-4 w-4" />
          </Link>
        </motion.div>
        <motion.div
          variants={imageVariantsRight}
          initial="hidden"
          animate={inView2 ? 'visible' : 'hidden'}
        >
          <div className="bg-gray-100 rounded-lg p-1">
            <img
              src="/screenshots/markets-search.png"
              alt="Markets Search"
              className="rounded-lg shadow-xl w-full"
            />
          </div>
        </motion.div>
      </div>

      {/* Feature 3: View Activity */}
      <div
        ref={ref3}
        className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
      >
        <motion.div
          className="order-2 lg:order-1"
          variants={imageVariantsLeft}
          initial="hidden"
          animate={inView3 ? 'visible' : 'hidden'}
        >
          <div className="bg-gray-100 rounded-lg p-1">
            <img
              src="/screenshots/activity-feed.png"
              alt="Activity Feed"
              className="rounded-lg shadow-xl w-full"
            />
          </div>
        </motion.div>
        <motion.div
          className="order-1 lg:order-2"
          variants={textVariants}
          initial="hidden"
          animate={inView3 ? 'visible' : 'hidden'}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-off-black p-3 rounded-lg">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              Track Market Activity
            </h3>
          </div>
          <p className="text-lg text-gray-600 mb-6">
            Monitor real-time trading activity across all markets. See what top
            traders are buying and selling, track large positions, and stay
            updated on market movements. Get notified of significant trades and
            market events.
          </p>
          <Link
            href="/activity"
            className="inline-flex items-center text-off-black hover:text-off-black font-medium"
          >
            View Activity
            <ArrowUpRight className="ml-1 h-4 w-4" />
          </Link>
        </motion.div>
      </div>

      {/* Feature 4: Create Portfolio */}
      <div
        ref={ref4}
        className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
      >
        <motion.div
          variants={textVariants}
          initial="hidden"
          animate={inView4 ? 'visible' : 'hidden'}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-off-black p-3 rounded-lg">
              <Briefcase className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              Build Your Portfolio
            </h3>
          </div>
          <p className="text-lg text-gray-600 mb-6">
            Create a custom portfolio to track multiple trading accounts in one
            place. View consolidated PnL, positions, and performance metrics
            across all your wallets. Perfect for serious traders managing
            multiple accounts.
          </p>
          <Link
            href="/portfolio"
            className="inline-flex items-center text-off-black hover:text-off-black font-medium"
          >
            Create Portfolio
            <ArrowUpRight className="ml-1 h-4 w-4" />
          </Link>
        </motion.div>
        <motion.div
          variants={imageVariantsRight}
          initial="hidden"
          animate={inView4 ? 'visible' : 'hidden'}
        >
          <div className="bg-gray-100 rounded-lg p-1">
            <img
              src="/screenshots/portfolio-dashboard.png"
              alt="Portfolio Dashboard"
              className="rounded-lg shadow-xl w-full"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
