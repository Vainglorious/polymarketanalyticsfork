import { Dashboard as CombinedMarketsDashboard } from '@/components/ui/CombinedMarkets/Dashboard';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Polymarket vs Kalshi – Compare Prediction Markets & Prices',
  description:
    "Compare over 60,000 prediction markets across Polymarket and Kalshi side by side. Filter, search, and analyze prices from the world's top prediction market platforms in one dashboard.",
  alternates: {
    canonical: getURL('polymarket-vs-kalshi')
  },
  openGraph: {
    title: 'Polymarket vs Kalshi – Compare Prediction Markets & Prices',
    description:
      "Compare over 60,000 prediction markets across Polymarket and Kalshi side by side. Filter, search, and analyze prices from the world's top prediction market platforms in one dashboard.",
    url: getURL('polymarket-vs-kalshi'),
    type: 'website',
    siteName: 'Polymarket Analytics',
    images: [
      {
        url: getURL('opengraph-image.jpeg?v=3'),
        width: 1200,
        height: 600,
        alt: 'Polymarket vs Kalshi Comparison Tool'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@poly_data',
    creator: '@Primo_Data',
    title: 'Polymarket vs Kalshi – Compare Prediction Markets & Prices',
    description:
      "Compare over 60,000 prediction markets across Polymarket and Kalshi side by side. Filter, search, and analyze prices from the world's top prediction market platforms in one dashboard.",
    images: [getURL('opengraph-image.jpeg?v=3')]
  },
  other: {
    'script:ld+json': JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Polymarket vs Kalshi - Prediction Market Comparison Tool',
      description:
        "Compare over 60,000 prediction markets across Polymarket and Kalshi side by side. Filter, search, and analyze prices from the world's top prediction market platforms in one dashboard.",
      url: getURL('polymarket-vs-kalshi'),
      applicationCategory: 'FinanceApplication',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD'
      },
      operatingSystem: 'Web browser',
      browserRequirements: 'Requires JavaScript. Requires HTML5.',
      author: {
        '@type': 'Organization',
        name: 'Polymarket Analytics',
        url: 'https://polymarketanalytics.com'
      },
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
      }
    })
  }
};

export default function CombinedMarketsPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-50">
      {/* Hero section */}
      <div className="bg-[#191919]">
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <h1 className="text-3xl font-bold text-white font-display">
            Polymarket vs Kalshi
          </h1>
          <p className="text-white/80 text-base mt-1">
            Prediction market directory & price comparison tool
          </p>{' '}
          <p className="text-gray-700 sr-only">
            Search across 60,000+ prediction markets from Polymarket and Kalshi
            in one place. Use our interactive table to find markets, discover
            price differences, and gain insights from the wisdom of crowds
            across both platforms in near real-time.
          </p>
        </section>
      </div>

      {/* Dashboard section */}
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="h-72 w-full bg-gray-100 animate-pulse flex items-center justify-center">
              <div className="text-gray-400">Loading dashboard...</div>
            </div>
          }
        >
          <CombinedMarketsDashboard />
        </Suspense>
      </div>

      {/* Platform info section */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-gray-900 text-center">
            About the Prediction Market Platforms
          </h2>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="bg-blue-50 p-8 rounded-xl shadow-sm border border-blue-100">
              <div className="flex items-center mb-4">
                <Link href="https://polymarket.com" target="_blank">
                  <Image
                    src="/polymarket-logo.png"
                    alt="Polymarket Logo"
                    width={200}
                    height={100}
                  />
                </Link>
              </div>
              <p className="text-gray-700 mb-4 leading-relaxed">
                Polymarket is a global prediction market platform built on
                blockchain technology. It offers thousands of markets across
                diverse categories including politics, crypto, economics,
                sports, and entertainment. Polymarket operates using USDC (a
                crypto stablecoin) on the Polygon network.
              </p>
            </div>

            <div className="bg-teal-50 p-8 rounded-xl shadow-sm border border-teal-100">
              <div className="flex items-center mb-4">
                <Link href="https://kalshi.com" target="_blank">
                  <Image
                    src="/kalshi.svg"
                    alt="Kalshi Logo"
                    width={120}
                    height={50}
                    className="py-2"
                  />
                </Link>
              </div>
              <p className="text-gray-700 mb-4 leading-relaxed">
                Kalshi is a US-based prediction market platform that allows
                users to trade on the outcome of future events using USD. Kalshi
                focuses on markets related to economics, politics, weather, and
                sports. It operates with traditional banking methods, allowing
                users to deposit and withdraw using regular USD.
              </p>
            </div>
          </div>

          <div className="sr-only">
            {/* How it works section */}
            <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-gray-900 text-center">
              How Our Comparison Tool Works
            </h2>

            <div className="mb-16">
              <p className="text-gray-700 mb-8 text-center max-w-4xl mx-auto leading-relaxed">
                Our Polymarket vs Kalshi comparison tool is the only place where
                you can view and analyze markets from both platforms side by
                side in near real-time. Here's what you can do:
              </p>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5"
                        />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800">
                      Compare Market Prices
                    </h3>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    View the same events on both platforms to compare
                    probabilities and identify price discrepancies that could
                    represent trading opportunities.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800">
                      Search All Markets
                    </h3>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    Use our powerful search functionality to find specific
                    markets across both Polymarket and Kalshi simultaneously.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800">
                      Filter by Category
                    </h3>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    Narrow down markets by category, topic, or other parameters
                    to focus on the events that interest you most.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800">
                      Track Price Changes
                    </h3>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    Monitor how prediction market prices change over time on
                    both platforms to understand market sentiment.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800">
                      Discover New Markets
                    </h3>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    Explore the full range of markets available on both
                    Polymarket and Kalshi, including niche topics and trending
                    events.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 8.688c0-.864.933-1.405 1.683-.977l7.108 4.062a1.125 1.125 0 0 1 0 1.953l-7.108 4.062A1.125 1.125 0 0 1 3 16.81V8.688ZM12.75 8.688c0-.864.933-1.405 1.683-.977l7.108 4.062a1.125 1.125 0 0 1 0 1.953l-7.108 4.062a1.125 1.125 0 0 1-1.683-.977V8.688Z"
                        />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-800">
                      Real-time Updates
                    </h3>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    Get the latest prices from both prediction market platforms,
                    updated in near real-time to ensure you have the most
                    current information.
                  </p>
                </div>
              </div>
            </div>

            {/* Key features section */}
            <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-gray-900 text-center">
              Key Features of Our Prediction Market Comparison Tool
            </h2>

            <div className="bg-white rounded-xl shadow-md overflow-hidden mb-16">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Feature
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                      <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-900">
                        Comprehensive Coverage
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-700">
                        Access to 60,000+ markets from both Polymarket and
                        Kalshi in one place
                      </td>
                    </tr>
                    <tr>
                      <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-900">
                        Side-by-Side Comparison
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-700">
                        Directly compare identical or similar markets across
                        both platforms
                      </td>
                    </tr>
                    <tr>
                      <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-900">
                        Advanced Filtering
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-700">
                        Filter by platform, category, resolution date, volume,
                        and more
                      </td>
                    </tr>
                    <tr>
                      <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-900">
                        Unified Search
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-700">
                        Search across both prediction market platforms at once
                        with a single query
                      </td>
                    </tr>
                    <tr>
                      <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-900">
                        Market Statistics
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-700">
                        View trading volume, liquidity, and other key statistics
                        for each market
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
