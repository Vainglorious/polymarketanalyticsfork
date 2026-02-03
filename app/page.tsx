import { Home } from '@/components/ui/Home/Home';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Markets } from '@/components/ui/Home/Markets';
import { Traders } from '@/components/ui/Home/Traders';
import { AnimatedFeatures } from '@/components/ui/Home/AnimatedFeatures';
import { Prices } from '@/components/ui/Home/Prices';
import { TrackedExternalLink } from '@/components/ui/VercelAnalytics/TrackedExternalLink';
import { AdBanner } from '@/components/ui/Ads/AdBanner';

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
      url: 'https://polymarketanalytics.com/apple-touch-icon-v2.png',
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
    siteName: 'Polymarket Analytics',
    title:
      'Polymarket Analytics – Prediction Market Data, Analytics, and Dashboards',
    description:
      'Real-time prediction market data, analytics, and dashboards for Polymarket. Track top traders and access powerful research tools for informed decision-making.',
    images: [
      {
        url: getURL('opengraph-image.jpeg?v=3'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@poly_data',
    creator: '@Primo_Data',
    title:
      'Polymarket Analytics – Prediction Market Data, Analytics, and Dashboards',
    description:
      'Real-time prediction market data, analytics, and dashboards for Polymarket. Track top traders and access powerful research tools for informed decision-making.',
    images: [getURL('opengraph-image.jpeg?v=3')]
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
    <main className="w-full bg-gray-50 min-h-screen">
      <AdBanner />
      {/* Hero Section with Stats and Components */}
      <div className="bg-off-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              Polymarket Data & Analytics
            </h1>
            <p className="text-white">
              The global prediction market analytics platform to view every
              trader, market, position, and trade.
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Stats Column */}
            <div className="lg:col-span-1">
              <Home />
            </div>
            {/* Markets and Traders Columns */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
              <Markets />
              <Traders />
            </div>
          </div>
        </div>
      </div>

      {/* Citations Section - Restored to Original */}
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
                  Polymarket Analytics is powered by Goldsky's data
                  infrastructure, enabling us to update our data every 5 minutes
                </span>
              </a>
            </div>

            <div className="h-4 w-px bg-border/5 hidden md:block" />

            {/* Supported by Section - Restored */}
            <div className="flex items-center gap-2 md:gap-4 whitespace-nowrap py-1">
              <span className="md:text-sm text-[10px] text-muted-foreground">
                Supported by:
              </span>
                            <TrackedExternalLink
                href="https://polymarket.com"
                target="_blank"
                rel="noopener noreferrer"
                className="relative group flex items-center gap-2"
                event="PolymarketOutboundLink"
                eventProps={{ source: 'index_page' }}
              >
                <div className="absolute inset-0 bg-primary/10 blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                <img
                  src="polymarket-logo.png"
                  className="md:h-8 h-5 w-auto grayscale hover:grayscale-0 transition-all duration-300"
                  alt="polymarket"
                />
              </TrackedExternalLink>
            </div>
          </div>
        </div>
      </div>

      {/* Prices Section */}
      <div className="bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Prices />
        </div>
      </div>

      {/* Features Section with Screenshots */}
      <div className="bg-white ">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Powerful Tools
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Get deep insights into prediction markets with our comprehensive
              suite of analytics tools
            </p>
          </div>

          <div className="space-y-20">
            <AnimatedFeatures />
          </div>
        </div>
      </div>
    </main>
  );
}
