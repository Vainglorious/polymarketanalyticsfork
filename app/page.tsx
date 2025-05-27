import { Home } from '@/components/ui/Home/Home';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Search } from '@/components/ui/Search/Search';
import Link from 'next/link';
import {
  BarChart3,
  ArrowRight,
  LineChart,
  ChevronDown,
  BarChart2,
  Search as SearchIcon,
  Briefcase,
  LayoutDashboard
} from 'lucide-react';
import { Markets } from '@/components/ui/Home/Markets';
import { Traders } from '@/components/ui/Home/Traders';
import { Prices } from '@/components/ui/Home/Prices';

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Polymarket Analytics',
  url: 'https://polymarketanalytics.com',
  description:
    'Real-time prediction market data, analytics, and dashboards for Polymarket. Track top traders and access powerful research tools for informed decision-making.',
  publisher: {
    '@type': 'Organization',
    name: 'Polymarket Analytics',
    url: 'https://polymarketanalytics.com',
    logo: {
      '@type': 'ImageObject',
      url: 'https://polymarketanalytics.com/apple-touch-icon.png',
      width: 180,
      height: 180
    }
  },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate:
        'https://polymarketanalytics.com/markets/{search_term_string}'
    },
    'query-input': 'required name=search_term_string'
  }
};

export const metadata: Metadata = {
  title:
    'Polymarket Analytics – Prediction Market Data, Analytics, and Dashboards',
  description:
    'Real-time prediction market data, analytics, and dashboards for Polymarket. Track top traders and access powerful research tools for informed decision-making.',
  keywords:
    'Polymarket Analytics, Polymarket data, Polymarket traders, Polymarket leaderboard, Polymarket dashboards, prediction market data',
  openGraph: {
    type: 'website',
    url: getURL(),
    title:
      'Polymarket Analytics – Prediction Market Data, Analytics, and Dashboards',
    description:
      'Real-time prediction market data, analytics, and dashboards for Polymarket. Track top traders and access powerful research tools for informed decision-making.',
    images: [
      {
        url: getURL('opengraph-image.jpeg'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics'
      }
    ]
  },
  alternates: {
    canonical: getURL()
  },
  other: {
    'script:ld+json': JSON.stringify(websiteSchema)
  }
};

export default function IndexPage() {
  return (
    <main className="w-full overflow-x-hidden">
      <div className="bg-[#1652f0]">
        <Home />

        {/* Search and Navigation Section */}
        <div className="bg-[#1652f0] pt-0 pb-4 sm:pb-8">
          <div className="max-w-xl mx-auto px-4 flex flex-col items-center relative z-10">
            <div className="w-full max-w-md">
              <div className="bg-white/15 backdrop-blur-md rounded-xl shadow-lg border border-white/20">
                <Search />
              </div>
            </div>
          </div>
        </div>

        {/* Citations Section */}
        <div className="py-2 bg-[#F1F1F1] shadow-2xl border border-blue-200/60 mx-0">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 md:gap-x-16 md:flex-nowrap md:flex-row">
              <div className="flex items-center gap-2 md:gap-4 whitespace-nowrap w-full md:w-auto justify-center md:justify-start py-1">
                <span className="md:text-sm text-[10px] text-muted-foreground">
                  Cited by:
                </span>
                <div className="flex items-center gap-4 md:gap-6">
                  <a
                    href="https://www.wsj.com/finance/trump-odds-polymarket-election-betting-whale-3d94bed3"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground/80 hover:text-foreground transition-colors"
                  >
                    <img
                      src="/WSJ_Logo.svg"
                      className="md:h-5 h-3 w-auto grayscale hover:grayscale-0 transition-all duration-300"
                      alt="Wall Street Journal"
                    />
                    <span className="sr-only">
                      Wall Street Journal article featuring Polymarket Analytics
                      data and insights on election betting markets
                    </span>
                  </a>
                  <a
                    href="https://www.coindesk.com/markets/2024/11/06/polymarket-resolves-presidential-election-contract/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative group"
                  >
                    <div className="absolute inset-0 bg-primary/10 blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                    <img
                      src="/coindesk.png"
                      className="md:h-5 h-3 w-auto relative text-foreground/80 group-hover:text-foreground transition-colors grayscale hover:grayscale-0 transition-all duration-300"
                      alt="CoinDesk"
                    />
                    <span className="sr-only">
                      CoinDesk article referencing Polymarket Analytics for
                      presidential election contract resolution data
                    </span>
                  </a>
                </div>
              </div>

              <div className="h-4 w-px bg-border/5 hidden md:block" />

              {/* Powered by Section - Restored */}
              <div className="flex items-center gap-2 md:gap-4 whitespace-nowrap py-1">
                <span className="md:text-sm text-[10px] text-muted-foreground">
                  Powered by:
                </span>
                <a
                  href="https://goldsky.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative group flex items-center gap-2"
                >
                  <img
                    src="https://goldsky.com/images/favicon.svg"
                    className="md:h-5 h-3 w-auto grayscale group-hover:grayscale-0 transition-all duration-300"
                    alt="Goldsky"
                  />
                  <p className="font-mono md:text-xl text-sm font-bold uppercase text-black">
                    Goldsky
                  </p>
                  <span className="sr-only">
                    Polymarket Analytics is powered by Goldsky\'s data
                    infrastructure, enabling us to update our data every 5
                    minutes
                  </span>
                </a>
              </div>

              <div className="h-4 w-px bg-border/5 hidden md:block" />

              {/* Supported by Section - Restored */}
              <div className="flex items-center gap-2 md:gap-4 whitespace-nowrap py-1">
                <span className="md:text-sm text-[10px] text-muted-foreground">
                  Supported by:
                </span>
                <a
                  href="https://polymarket.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative group flex items-center gap-2"
                >
                  <div className="absolute inset-0 bg-primary/10 blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                  <img
                    src="polymarket-logo-5.png"
                    className="md:h-8 h-5 w-auto grayscale hover:grayscale-0 transition-all duration-300"
                    alt="polymarket"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Latest Activities Section */}
        <div className="bg-[#1652f0] pt-4 sm:pt-8 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="rounded-lg max-h-[500px]">
                <Markets />
              </div>
              <div className="rounded-lg max-h-[500px]">
                <Traders />
              </div>
              <div className="rounded-lg max-h-[500px]">
                <Prices />
              </div>
            </div>
          </div>
        </div>

        {/* Updated Introduction Section with Unique Features */}
        <div className="bg-white py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
              Real-Time Prediction Market Data, Analytics, and Dashboards
            </h2>
            <p className="text-lg text-center text-gray-700 mb-12 max-w-4xl mx-auto leading-relaxed">
              Polymarket Analytics provides prediction market insights with
              comprehensive data updated every 15 minutes. Our platform offers
              unique features you won't find anywhere else.
            </p>

            {/* Feature Cards Section - Redesigned */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* PnL Tracking Feature */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-blue-200 p-6 flex flex-col h-full">
                <div className="flex items-center mb-4">
                  <div className="bg-white p-3 rounded-full mr-3 shadow-sm">
                    <BarChart3 className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Complete PnL Tracking
                  </h3>
                </div>
                <p className="text-gray-700 mb-4 flex-grow">
                  View profit and loss for every position across every market
                  and trader. See all Trader's wins/losses and analyze the
                  biggest winners/losers for any specific market.
                </p>
                <Link
                  href="/traders"
                  className="text-blue-600 hover:text-blue-800 font-medium flex items-center group mt-2"
                >
                  Explore Trader PnL{' '}
                  <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* PnL Over Time Feature */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-blue-200 p-6 flex flex-col h-full">
                <div className="flex items-center mb-4">
                  <div className="bg-white p-3 rounded-full mr-3 shadow-sm">
                    <LineChart className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    PnL Over Time
                  </h3>
                </div>
                <p className="text-gray-700 mb-4 flex-grow">
                  Track trader performance over time with detailed charts
                  showing overall PnL trends and market-specific performance.
                  Identify consistent winners and analyze performance patterns.
                </p>
                <Link
                  href="/traders"
                  className="text-blue-600 hover:text-blue-800 font-medium flex items-center group mt-2"
                >
                  View Performance Charts{' '}
                  <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Open Interest Tracking */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-blue-200 p-6 flex flex-col h-full">
                <div className="flex items-center mb-4">
                  <div className="bg-white p-3 rounded-full mr-3 shadow-sm">
                    <BarChart2 className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Open Interest Insights
                  </h3>
                </div>
                <p className="text-gray-700 mb-4 flex-grow">
                  Monitor current open interest for every market as well as over
                  time. Open Interest is a critical metric showing demand and a
                  great indicator of market significance in addition to volume.
                </p>
                <Link
                  href="/markets"
                  className="text-blue-600 hover:text-blue-800 font-medium flex items-center group mt-2"
                >
                  Explore Open Interest{' '}
                  <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Cross-Platform Search */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-blue-200 p-6 flex flex-col h-full">
                <div className="flex items-center mb-4">
                  <div className="bg-white p-3 rounded-full mr-3 shadow-sm">
                    <SearchIcon className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Cross-Platform Search
                  </h3>
                </div>
                <p className="text-gray-700 mb-4 flex-grow">
                  Search the leading prediction market platforms, Polymarket and
                  Kalshi, in one unified view. Find markets across platforms,
                  compare prices, and identify arbitrage opportunities.
                </p>
                <Link
                  href="/polymarket-vs-kalshi"
                  className="text-blue-600 hover:text-blue-800 font-medium flex items-center group mt-2"
                >
                  Try Cross-Platform Search{' '}
                  <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Trader Performance by Category */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-blue-200 p-6 flex flex-col h-full">
                <div className="flex items-center mb-4">
                  <div className="bg-white p-3 rounded-full mr-3 shadow-sm">
                    <LayoutDashboard className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Category Performance
                  </h3>
                </div>
                <p className="text-gray-700 mb-4 flex-grow">
                  View trader performance (PnL, Win Rate, etc.) broken down by
                  category. Discover specialists in categories like Crypto,
                  Politics, Sports, and more!
                </p>
                <Link
                  href="/traders?#categories"
                  className="text-blue-600 hover:text-blue-800 font-medium flex items-center group mt-2"
                >
                  View Category Leaderboards{' '}
                  <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Multi-Account Portfolio */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-blue-200 p-6 flex flex-col h-full">
                <div className="flex items-center mb-4">
                  <div className="bg-white p-3 rounded-full mr-3 shadow-sm">
                    <Briefcase className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Multi-Account Portfolio
                  </h3>
                </div>
                <p className="text-gray-700 mb-4 flex-grow">
                  Track PnL and positions across multiple accounts in one
                  consolidated view. Perfect for traders who operate with
                  several wallets or manage team accounts.
                </p>
                <Link
                  href="/portfolio"
                  className="text-blue-600 hover:text-blue-800 font-medium flex items-center group mt-2"
                >
                  Build Your Portfolio{' '}
                  <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section for SEO - Now with collapsible sections */}
        <div className="bg-gray-50 pt-12 pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">
              Frequently Asked Questions
            </h2>
            <p className="text-center text-gray-600 mb-12 max-w-3xl mx-auto">
              Learn more about Polymarket Analytics and how it can help you
            </p>
            <div className="space-y-4">
              {/* FAQ Item 1 */}
              <details className="group bg-white rounded-xl shadow-sm border border-gray-100 hover:border-gray-200 transition duration-300">
                <summary className="flex justify-between items-center cursor-pointer p-6 text-xl font-semibold text-gray-900">
                  What is Polymarket?
                  <ChevronDown className="h-5 w-5 text-gray-500 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-6 pt-0 text-gray-700 leading-relaxed">
                  Polymarket is a global, decentralized prediction market
                  platform built on blockchain technology where users can bet on
                  the outcomes of future events. It allows people to trade on
                  their beliefs about real-world events, from politics and
                  economics to sports and entertainment. The market prices
                  represent the crowd's estimation of an event's probability of
                  occurring.
                </div>
              </details>

              {/* FAQ Item 2 */}
              <details className="group bg-white rounded-xl shadow-sm border border-gray-100 hover:border-gray-200 transition duration-300">
                <summary className="flex justify-between items-center cursor-pointer p-6 text-xl font-semibold text-gray-900">
                  What is Polymarket Analytics?
                  <ChevronDown className="h-5 w-5 text-gray-500 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-6 pt-0 text-gray-700 leading-relaxed">
                  Polymarket Analytics is a comprehensive platform that provides
                  real-time data dashboards, analytics, and insights for
                  Polymarket prediction markets. We track trader performance,
                  market trends, and historical data to help users make more
                  informed decisions.
                </div>
              </details>

              {/* FAQ Item 3 */}
              <details className="group bg-white rounded-xl shadow-sm border border-gray-100 hover:border-gray-200 transition duration-300">
                <summary className="flex justify-between items-center cursor-pointer p-6 text-xl font-semibold text-gray-900">
                  Is Polymarket Analytics run by Polymarket?
                  <ChevronDown className="h-5 w-5 text-gray-500 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-6 pt-0 text-gray-700 leading-relaxed">
                  No, Polymarket Analytics is an independent platform that is
                  not owned or operated by Polymarket. We are a separate entity
                  that specializes in analyzing and visualizing Polymarket data.
                  While we are supported by Polymarket, we operate independently
                  to provide unbiased analytics and insights.
                </div>
              </details>

              {/* FAQ Item 4 */}
              <details className="group bg-white rounded-xl shadow-sm border border-gray-100 hover:border-gray-200 transition duration-300">
                <summary className="flex justify-between items-center cursor-pointer p-6 text-xl font-semibold text-gray-900">
                  How is Polymarket Analytics different from Polymarket?
                  <ChevronDown className="h-5 w-5 text-gray-500 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-6 pt-0 text-gray-700 leading-relaxed">
                  Polymarket is a prediction market platform where users trade
                  on event outcomes, while Polymarket Analytics is an analytics
                  platform that provides comprehensive data insights. Key
                  differences include: (1) Complete PnL tracking for every
                  position and trader; (2) Performance tracking over time with
                  detailed charts; (3) Open interest insights showing market
                  demand; (4) Cross-platform search capabilities comparing
                  Polymarket with Kalshi; (5) Category-specific trader
                  performance metrics; and (6) Multi-account portfolio tracking
                  for consolidated views.
                </div>
              </details>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
