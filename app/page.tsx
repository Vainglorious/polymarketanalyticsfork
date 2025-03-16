import { Home } from '@/components/ui/Home/Home';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Search } from '@/components/ui/Search/Search';
import Link from 'next/link';
import { Terminal } from 'lucide-react';

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Polymarket Analytics',
  url: 'https://polymarketanalytics.com',
  description:
    'Track top traders, explore markets, and access powerful analytics tools for Polymarket trading. Get detailed insights and performance metrics for informed decision-making.',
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
  title: 'Polymarket Analytics | Prediction Market Data and Insights',
  description:
    'Track top traders, explore markets, and access powerful analytics tools for Polymarket trading. Get detailed insights and performance metrics for informed decision-making.',
  keywords:
    'Polymarket Analytics, prediction markets, trading analytics, market insights, trader performance',
  openGraph: {
    type: 'website',
    url: getURL(),
    title: 'Polymarket Analytics | Comprehensive Market Data and Insights',
    description:
      'Track top traders, explore markets, and access powerful analytics tools for Polymarket trading.',
    images: [
      {
        url: getURL('opengraph-image.jpeg'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Dashboard'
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

        {/* Search and Navigation Section */}
        <div className="bg-blue-600 pb-16 -mt-4 relative">
          {/* Decorative elements */}
          <div className="absolute inset-0 overflow-hidden opacity-10">
            <div className="absolute bottom-0 left-1/4 w-64 h-64 rounded-full bg-white/20 blur-3xl"></div>
            <div className="absolute top-1/3 right-1/4 w-48 h-48 rounded-full bg-white/20 blur-3xl"></div>
          </div>

          <div className="max-w-xl mx-auto px-4 flex flex-col items-center relative z-10">
            <div className="mb-10 w-full max-w-md">
              <div className="bg-white/10 backdrop-blur-md p-1 md:p-2 rounded-2xl shadow-lg border border-white/20">
                <Search />
                <span className="sr-only">
                  Search all 1 million plus Traders and Markets, both past and
                  present. Our comprehensive database allows you to find any
                  trader or market on Polymarket.
                </span>
              </div>
            </div>
            <div>
              <Link
                href="/terminal"
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-green-600 hover:bg-green-500 shadow-lg hover:shadow-xl transition-all duration-200 group"
              >
                <Terminal className="mr-2 h-5 w-5 group-hover:animate-pulse" />
                Open Terminal
                <span className="sr-only">
                  Access our powerful terminal interface to monitor trader
                  performance, including profit and loss over time. Create
                  custom market lists with advanced filters, searches, and
                  sorts.
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Citations Section - Moved directly into page.tsx */}
        <div className="container py-8 bg-white">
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
                  infrastructure, enabling us to update our data every 5 minutes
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
                <span className="sr-only">
                  Polymarket Analytics is supported by Polymarket, allowing you
                  to favorite markets, traders, tags, and creators for a
                  personalized experience
                </span>
              </a>
            </div>
          </div>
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
