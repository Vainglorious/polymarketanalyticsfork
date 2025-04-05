import { Home } from '@/components/ui/Home/Home';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Search } from '@/components/ui/Search/Search';
import Link from 'next/link';
import {
  Terminal,
  BarChart3,
  ArrowRight,
  BookOpen,
  Users,
  LineChart,
  TrendingUp,
  Check,
  ExternalLink,
  Globe
} from 'lucide-react';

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
      <div className="bg-white">
        <Home />

        {/* Search and Navigation Section */}
        <div className="bg-blue-600 pb-16 -mt-4 relative">
          {/* Decorative elements */}
          <div className="absolute inset-0 overflow-hidden opacity-10">
            <div className="absolute bottom-0 left-1/4 w-64 h-64 rounded-full bg-white/20 blur-3xl"></div>
            <div className="absolute top-1/3 right-1/4 w-48 h-48 rounded-full bg-white/20 blur-3xl"></div>
          </div>

          <div className="max-w-xl mx-auto px-4 flex flex-col items-center relative z-10">
            <div className="w-full max-w-md">
              <div className="bg-white/10 backdrop-blur-md p-1 md:p-2 rounded-2xl shadow-lg border border-white/20">
                <Search />
              </div>
            </div>
          </div>
        </div>

        {/* Citations Section - Moved directly under hero */}
        <div className="bg-white py-6 border-b border-gray-100">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col items-center justify-center gap-6 md:gap-16 md:flex-row">
              <div className="flex items-center gap-2 md:gap-4 whitespace-nowrap w-full md:w-auto justify-center md:justify-start py-1">
                <span className="md:text-sm text-xs text-muted-foreground">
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
                      className="md:h-5 h-4 w-auto"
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
                      className="md:h-5 h-4 w-auto relative text-foreground/80 group-hover:text-foreground transition-colors"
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

              <div className="flex items-center gap-2 md:gap-4 whitespace-nowrap w-full md:w-auto justify-center md:justify-start py-1">
                <span className="md:text-sm text-xs text-muted-foreground">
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
                    className="md:h-5 h-4 w-auto"
                    alt="Goldsky"
                  />
                  <p className="font-mono md:text-xl text-sm font-bold uppercase text-black">
                    Goldsky
                  </p>
                  <span className="sr-only">
                    Polymarket Analytics is powered by Goldsky's data
                    infrastructure, enabling us to update our data every 5
                    minutes
                  </span>
                </a>
              </div>

              <div className="h-4 w-px bg-border/5 hidden md:block" />

              <div className="flex items-center gap-2 md:gap-4 whitespace-nowrap w-full md:w-auto justify-center md:justify-start py-1">
                <span className="md:text-sm text-xs text-muted-foreground">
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
                    src="poly.png"
                    className="md:h-8 h-6 w-auto"
                    alt="polymarket"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Introduction Section with Keywords */}
        <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
            Real-Time Prediction Market Data, Analytics, and Dashboards
          </h2>
          <p className="text-lg text-center text-gray-700 mb-12 max-w-4xl mx-auto leading-relaxed">
            Polymarket Analytics provides prediction market insights and
            interactive dashboards for traders, researchers, and blockchain
            analysts. Explore historical Polymarket data, track market trends,
            and monitor trader performance (smart vs. dumb money) – all updated
            every 5 minutes.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Markets Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
              <div className="p-8 sm:p-10">
                <div className="flex items-center mb-5">
                  <div className="bg-blue-100 p-3 rounded-full mr-4">
                    <Globe className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">Markets</h3>
                </div>
                <p className="text-gray-700 mb-8 leading-relaxed">
                  Search and analyze all active and historical prediction
                  markets with comprehensive price data. Track performance, view
                  odds, and analyze trading volumes across all Polymarket
                  categories.
                </p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Historical price data and volume charts
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Market filtering by category and status
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Advanced market search capabilities
                    </p>
                  </li>
                </ul>
                <Link
                  href="/markets"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Explore Markets <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Traders Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
              <div className="p-8 sm:p-10">
                <div className="flex items-center mb-5">
                  <div className="bg-blue-100 p-3 rounded-full mr-4">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">Traders</h3>
                </div>
                <p className="text-gray-700 mb-8 leading-relaxed">
                  Monitor top performers, analyze smart money vs. dumb money,
                  and track trader PnL over time. Discover who's winning, who's
                  losing, and identify successful trading strategies.
                </p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Trader rankings by PnL and win rate
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Position history and trading patterns
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Smart money vs. dumb money analysis
                    </p>
                  </li>
                </ul>
                <Link
                  href="/traders"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  View Top Traders <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Terminal Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
              <div className="p-8 sm:p-10">
                <div className="flex items-center mb-5">
                  <div className="bg-blue-100 p-3 rounded-full mr-4">
                    <Terminal className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    Price Terminal
                  </h3>
                </div>
                <p className="text-gray-700 mb-8 leading-relaxed">
                  Get near real-time data with automatic updates every 5 minutes
                  for all markets and positions. Filter, search, and sort
                  through all Polymarket prediction market prices in one place.
                </p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Real-time price feed and updates
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Advanced filtering and sorting options
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Comprehensive market data visualization
                    </p>
                  </li>
                </ul>
                <Link
                  href="/terminal"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Access Terminal <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Polymarket vs Kalshi Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
              <div className="p-8 sm:p-10">
                <div className="flex items-center mb-5">
                  <div className="bg-blue-100 p-3 rounded-full mr-4">
                    <LineChart className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    Platform Comparison
                  </h3>
                </div>
                <p className="text-gray-700 mb-8 leading-relaxed">
                  Compare over 60,000 prediction markets across Polymarket and
                  Kalshi side by side. Analyze price differences, identify
                  arbitrage opportunities, and monitor market sentiment across
                  platforms.
                </p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Side-by-side market comparison
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Price discrepancy identification
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="ml-3 text-gray-700">
                      Cross-platform market analysis
                    </p>
                  </li>
                </ul>
                <Link
                  href="/polymarket-vs-kalshi"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Compare Platforms <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Who Is Polymarket Analytics For Section */}
        <div className="bg-gray-50 py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
              Who Is Polymarket Analytics For?
            </h2>
            <p className="text-center text-gray-600 mb-12 max-w-3xl mx-auto">
              Our platform serves multiple user types with specialized tools and
              insights
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white p-8 rounded-xl shadow-md transition duration-300 hover:shadow-lg border border-gray-100">
                <h3 className="text-xl font-semibold mb-4 text-gray-900 flex items-center">
                  <span className="bg-blue-100 p-2 rounded-full mr-3">
                    <Users className="h-5 w-5 text-blue-600" />
                  </span>
                  Crypto Traders
                </h3>
                <p className="text-gray-700 mb-6 leading-relaxed">
                  Make data-driven bets with real-time market odds and whale
                  tracking. Identify successful trading patterns and follow
                  smart money movements.
                </p>
                <Link
                  href="/traders"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  View Top Traders <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
              <div className="bg-white p-8 rounded-xl shadow-md transition duration-300 hover:shadow-lg border border-gray-100">
                <h3 className="text-xl font-semibold mb-4 text-gray-900 flex items-center">
                  <span className="bg-blue-100 p-2 rounded-full mr-3">
                    <BookOpen className="h-5 w-5 text-blue-600" />
                  </span>
                  Market Researchers
                </h3>
                <p className="text-gray-700 mb-6 leading-relaxed">
                  Access complete Polymarket historical data for academic or
                  quantitative research. Analyze prediction accuracy and market
                  efficiency.
                </p>
                <Link
                  href="/markets"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Explore Markets <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
              <div className="bg-white p-8 rounded-xl shadow-md transition duration-300 hover:shadow-lg border border-gray-100">
                <h3 className="text-xl font-semibold mb-4 text-gray-900 flex items-center">
                  <span className="bg-blue-100 p-2 rounded-full mr-3">
                    <LineChart className="h-5 w-5 text-blue-600" />
                  </span>
                  Data Analysts
                </h3>
                <p className="text-gray-700 mb-6 leading-relaxed">
                  Leverage our Polymarket dashboards for on-chain analysis.
                  Compare platform performance and identify arbitrage
                  opportunities.
                </p>
                <Link
                  href="/polymarket-vs-kalshi"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Compare Platforms <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section for SEO */}
        <div className="bg-gray-50 py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">
              Frequently Asked Questions
            </h2>
            <p className="text-center text-gray-600 mb-12 max-w-3xl mx-auto">
              Learn more about Polymarket Analytics and how it can help you
            </p>
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-gray-200 transition duration-300">
                <h3 className="text-xl font-semibold mb-3 text-gray-900">
                  What is Polymarket?
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  Polymarket is a global, decentralized prediction market
                  platform built on blockchain technology where users can bet on
                  the outcomes of future events. It allows people to trade on
                  their beliefs about real-world events, from politics and
                  economics to sports and entertainment. The market prices
                  represent the crowd's estimation of an event's probability of
                  occurring.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-gray-200 transition duration-300">
                <h3 className="text-xl font-semibold mb-3 text-gray-900">
                  What is Polymarket Analytics?
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  Polymarket Analytics is a comprehensive platform that provides
                  real-time data dashboards, analytics, and insights for
                  Polymarket prediction markets. We track trader performance,
                  market trends, and historical data to help users make more
                  informed decisions.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-gray-200 transition duration-300">
                <h3 className="text-xl font-semibold mb-3 text-gray-900">
                  Is Polymarket Analytics run by Polymarket?
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  No, Polymarket Analytics is an independent platform that is
                  not owned or operated by Polymarket. We are a separate entity
                  that specializes in analyzing and visualizing Polymarket data.
                  While we are supported by Polymarket, we operate independently
                  to provide unbiased analytics and insights.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-gray-200 transition duration-300">
                <h3 className="text-xl font-semibold mb-3 text-gray-900">
                  How often is Polymarket data updated?
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  All data on Polymarket Analytics is updated every 5 minutes,
                  providing near real-time insights into market movements,
                  trader positions, and price changes across all tracked
                  markets.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-gray-200 transition duration-300">
                <h3 className="text-xl font-semibold mb-3 text-gray-900">
                  What insights can I gain from Polymarket Analytics?
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  Our platform offers insights into trader behavior (smart money
                  vs. dumb money), market efficiency, price trends, and
                  historical performance. You can track top performers, analyze
                  market sentiment, and discover trading patterns across all
                  Polymarket categories.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Hidden SEO text */}
        <div className="sr-only">
          <h2>Polymarket Analytics Features</h2>
          <ul>
            <li>🔍 Search all 1m+ Traders & Markets (past & present)</li>
            <li>📈 Monitor Trader performance, including PnL over time</li>
            <li>⭐️ Favorite Markets, Traders, Tags, and Creators</li>
            <li>🗒️ Create Market Lists with filters, searches, and sorts</li>
            <li>⚡️ Data updated every 5 minutes</li>
          </ul>
          <p>
            Polymarket Analytics provides comprehensive data and insights for
            prediction market traders. Track top performers, analyze market
            trends, and make informed trading decisions with our powerful tools.
          </p>
        </div>

        {/* Additional SEO content - hidden from visual display */}
        <div className="sr-only">
          <h2>Why Use Polymarket Analytics?</h2>
          <p>
            Our platform offers real-time data updated every 5 minutes,
            comprehensive trader performance metrics, and powerful tools for
            market analysis. Whether you're a casual observer or a serious
            trader, Polymarket Analytics provides the insights you need to
            understand prediction markets.
          </p>
          <h3>Key Features:</h3>
          <ul>
            <li>
              Comprehensive search across all historical and current markets
            </li>

            <li>
              Detailed trader performance tracking with profit and loss
              visualization
            </li>
            <li>Personalization through favorites and custom lists</li>
            <li>Advanced filtering and sorting capabilities</li>
            <li>Near real-time data updates every 5 minutes</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
