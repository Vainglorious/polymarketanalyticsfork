import { Dashboard as TradersDashboard } from '@/components/ui/Traders/Dashboard';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

export const metadata: Metadata = {
  title:
    'Polymarket Traders Leaderboard – Top Trader PnL, Positions, Wins & Losses',
  description:
    'Explore the complete Polymarket traders leaderboard with real-time stats on profit and loss (PnL), current holdings value, active positions, wins, and losses. Discover top winners ("sharp money") and biggest losers ("dumb money") to inform your prediction market strategy.',
  alternates: {
    canonical: getURL('traders')
  },
  openGraph: {
    title:
      'Polymarket Traders Leaderboard – Top Trader PnL, Positions, Wins & Losses',
    description:
      'Explore the complete Polymarket traders leaderboard with real-time stats on profit and loss (PnL), current holdings value, active positions, wins, and losses. Discover top winners ("sharp money") and biggest losers ("dumb money") to inform your prediction market strategy.',
    url: getURL('traders'),
    type: 'website',
    siteName: 'Polymarket Analytics',
    images: [
      {
        url: getURL('opengraph-image.jpeg?v=3'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Traders Leaderboard'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@poly_data',
    creator: '@Primo_Data',
    title:
      'Polymarket Traders Leaderboard – Top Trader PnL, Positions, Wins & Losses',
    description:
      'Explore the complete Polymarket traders leaderboard with real-time stats on profit and loss (PnL), current holdings value, active positions, wins, and losses. Discover top winners ("sharp money") and biggest losers ("dumb money") to inform your prediction market strategy.',
    images: [getURL('opengraph-image.jpeg?v=3')]
  },
  other: {
    'script:ld+json': JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Polymarket Traders Leaderboard & Performance Analytics',
      description:
        'Explore the complete Polymarket traders leaderboard with real-time stats on profit and loss (PnL), current holdings value, active positions, wins, and losses. Discover top winners ("sharp money") and biggest losers ("dumb money") to inform your prediction market strategy.',
      url: getURL('traders'),
      isPartOf: {
        '@type': 'WebSite',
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
      },
      mainEntity: {
        '@type': 'ItemList',
        name: 'Polymarket Top Traders Leaderboard',
        description:
          'A comprehensive ranking of all Polymarket traders by overall profit/loss (PnL) and other key performance metrics.',
        itemListOrder: 'https://schema.org/ItemListOrderDescending',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            item: {
              '@type': 'Person',
              name: 'Top Polymarket Trader',
              description: 'Current highest profit Polymarket trader'
            }
          }
        ]
      }
    })
  }
};

export default function TradersPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-50">
      {/* Hero section */}
      <div className="bg-[#191919]">
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <h1 className="text-3xl font-bold text-white font-display">
            Polymarket Traders
          </h1>
          <p className="text-white/80 text-base mt-1">
            Comprehensive Leaderboards & Detailed Performance Analytics
          </p>

          <h2 className="text-2xl font-bold mb-4 text-gray-900 flex items-center -mb-0 sr-only">
            Browse Traders
          </h2>
          <p className="text-gray-700 sr-only">
            Filter and analyze over 1 million Polymarket traders by PnL, win
            rate, position size and more. Use this comprehensive leaderboard to
            identify top performers and gain insights into successful prediction
            market strategies.
          </p>
        </section>
      </div>

      {/* Dashboard section */}
      <div className="max-w-7xl mx-auto pt-2 pb-8 px-4 sm:px-6 lg:px-10">
        <Suspense
          fallback={
            <div className="h-72 w-full bg-gray-100 animate-pulse flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#191919]" />
            </div>
          }
        >
          <TradersDashboard />
        </Suspense>
      </div>

      {/* Trading Insights and Trader Types Section */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="sr-only">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900">
              Using the Leaderboard for Trading Insights
            </h2>
            <p className="text-gray-700 leading-relaxed mb-12 text-lg">
              By tracking top-performing traders, you can gain valuable insights
              into effective prediction market strategies. Check which markets
              they're active in, how they allocate their funds, and their
              win-loss patterns. Click on any trader's name to see their
              detailed profile and trading history. Our data is updated every 5
              minutes for real-time performance tracking.
            </p>

            <div className="grid md:grid-cols-2 gap-8 mb-16">
              <div className="bg-blue-50 p-8 rounded-xl shadow-sm border border-blue-100">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mr-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Sharp Traders
                  </h3>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  In prediction markets like Polymarket, a small fraction of
                  traders (the "sharp traders") typically account for most
                  profits. These traders often have sophisticated strategies,
                  deep market knowledge, and consistent performance. By studying
                  their trades and patterns, you can gain valuable insights into
                  successful prediction market strategies.
                </p>
              </div>

              <div className="bg-red-50 p-8 rounded-xl shadow-sm border border-red-100">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 mr-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Dumb Money
                  </h3>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  The majority of traders (often called "dumb money") tend to
                  incur losses in prediction markets. These traders might make
                  emotional decisions, lack proper research, or fail to manage
                  risk effectively. Understanding common mistakes can help you
                  avoid similar pitfalls in your own trading strategy.
                </p>
              </div>
            </div>

            {/* Metrics Grid Section */}
            <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-gray-900 text-center">
              Understanding Trader Performance Metrics
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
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
                        d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-lg text-gray-800">
                    Overall PnL
                  </h3>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  Net profit or loss across all trades, calculated as Total Wins
                  minus Total Losses.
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
                    Win Rate
                  </h3>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  Win Rate shows what percentage of a trader's <u>markets</u>{' '}
                  traded resulted in a net profit.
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
                        d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z"
                      />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-lg text-gray-800">
                    Current Value
                  </h3>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  Total market value of all open positions based on current
                  prices.
                </p>
              </div>
            </div>
          </div>
          {/* FAQ Section */}
          <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-gray-900 text-center">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold mb-3 text-gray-900">
                What is PnL on Polymarket?
              </h3>
              <p className="text-gray-700">
                PnL stands for Profit and Loss, indicating a trader's net
                earnings or losses across all Polymarket trades. Our leaderboard
                ranks traders primarily by their overall PnL, which is
                calculated by subtracting Total Losses from Total Wins. A
                positive number indicates overall profit, while a negative
                number shows the trader has lost money overall.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold mb-3 text-gray-900">
                What does Win Rate tell me?
              </h3>
              <p className="text-gray-700">
                Win Rate shows what percentage of a trader's <u>markets</u>{' '}
                traded resulted in a net profit. A higher win rate (closer to
                100%) indicates the trader is profitable in a larger proportion
                of the markets they participate in. However, win rate alone
                doesn't capture the magnitude of wins or losses. A trader could
                have a high win rate by winning small amounts in many markets
                but lose big in a few, resulting in a net loss overall (negative
                PnL). Conversely, a trader could have a low win rate but be
                highly profitable if their wins in a few markets are
                significantly larger than their losses in many others. It's
                calculated as: (Number of Markets with Net Profit) / (Total
                Number of Markets Traded).
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold mb-3 text-gray-900">
                What is Current Value?
              </h3>
              <p className="text-gray-700">
                Current Value represents the total value of all positions a
                trader currently holds in active markets, calculated using
                current market prices. This metric shows how much money the
                trader has outstanding across all their open positions, which
                can be useful for gauging their current market exposure and
                trading activity level.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold mb-3 text-gray-900">
                How often is the leaderboard updated?
              </h3>
              <p className="text-gray-700">
                Polymarket Analytics updates the traders leaderboard every 5
                minutes, ensuring you have near real-time data on trader
                performance and market activity.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold mb-3 text-gray-900">
                How can I track my own trading performance?
              </h3>
              <p className="text-gray-700">
                Sign up or log in to Polymarket Analytics to track your own
                trading performance, set up custom watchlists, and favorite
                markets & traders to stay updated on their activity.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold mb-3 text-gray-900">
                Understanding the Trader Leaderboard Metrics:
              </h3>
              <div className="mt-3 space-y-2 text-gray-700">
                <ul className="list-disc pl-5">
                  <li>
                    <strong>Market:</strong> A prediction market on Polymarket.
                    (e.g., "US Election").
                  </li>
                  <li>
                    <strong>Position:</strong> A specific outcome within a
                    market (e.g., "Trump Wins - Yes" in the "US Election"
                    market).
                  </li>
                  <li>
                    <strong>Rank:</strong> A trader's position on the
                    leaderboard, determined by their Overall PnL.
                  </li>
                  <li>
                    <strong>Trader:</strong> Username or wallet address of the
                    Polymarket trader. Clicking on a trader name takes you to
                    their detailed profile page.
                  </li>
                  <li>
                    <strong>Total Positions:</strong> The total number of
                    individual outcome shares (positions) this trader has bought
                    or sold across all markets and all time.
                  </li>
                  <li>
                    <strong>Active Positions:</strong> The number of open market
                    positions the trader currently holds (unresolved markets
                    where the trader still has money at stake).
                  </li>
                  <li>
                    <strong>Total Wins:</strong> The sum of net profits from all
                    individual markets where the trader's overall PnL for that
                    specific market was positive. If a trader nets +$75 in one
                    market and +$50 in another, $125 is added to Total Wins.
                  </li>
                  <li>
                    <strong>Total Losses:</strong> The sum of the absolute
                    values of net losses from all individual markets where the
                    trader's overall PnL for that specific market was negative.
                    If a trader nets -$20 in one market and -$30 in another, $50
                    is added to Total Losses.
                  </li>
                  <li>
                    <strong>Win Rate:</strong> The percentage of <u>markets</u>{' '}
                    traded where the trader achieved a net profit. Calculated as
                    (Number of Markets with Net Profit) / (Total Number of
                    Markets Traded).
                  </li>
                  <li>
                    <strong>Current Value:</strong> The total market value of
                    all open positions the trader currently holds, based on the
                    latest market prices.
                  </li>
                  <li>
                    <strong>Overall PnL:</strong> Profit and Loss, representing
                    the trader's net earnings or losses across all Polymarket
                    trades (Total Wins minus Total Losses).
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
