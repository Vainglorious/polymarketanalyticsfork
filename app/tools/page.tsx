import { Link } from 'lucide-react';
import { Citations } from '@/components/ui/Citations';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Analytics Tools & Resources | Polymarket Analytics',
  description:
    'Access a curated collection of powerful analytics tools, data platforms, and research resources for analyzing Polymarket prediction markets and trading data.',
  keywords:
    'Polymarket tools, trading analytics, prediction market tools, data analysis, research platforms',
  openGraph: {
    title: 'Analytics Tools & Resources | Polymarket Analytics',
    description:
      'Access a curated collection of powerful analytics tools and data platforms for Polymarket trading.',
    images: [
      {
        url: 'https://polymarketanalytics.com/opengraph-image.jpeg',
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Tools Dashboard'
      }
    ]
  }
};

export default function DataToolsPage() {
  return (
    <div>
      <div className="flex-grow" style={{ backgroundColor: '#060759' }}>
        <div className="max-w-7xl mx-auto pt-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6">
              <div className="flex flex-col">
                <h1 className="text-4xl font-display text-[#e5e5e5] mb-2 sm:mb-0">
                  Tools
                </h1>
                <p className="text-xl text-[#e5e5e5] font-light my-4">
                  A curated collection of the most useful tools and platforms
                  for analyzing Polymarket data.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Citations />

      <div className="flex-grow bg-[#e5e5e5]">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="grid gap-8 md:grid-cols-3">
              <div className="bg-[#f8fafc] p-6 hover:shadow-lg transition-shadow">
                <img
                  src="/screenshot_polymarket.jpeg"
                  alt="Polymarket Dashboard"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Polymarket
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://polymarket.com/dashboards/macro"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                  <a
                    href="https://twitter.com/polymarket"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Dashboards created by Polymarket on selected markets and
                  themes.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_goldsky.jpeg"
                  alt="Goldsky"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Goldsky
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://goldsky.com/blog/polymarket-dataset"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                  <a
                    href="https://twitter.com/goldskyio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Comprehensive datasets and tools for Polymarket researchers
                  and analysts.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_polytrader.jpeg"
                  alt="Polytrader"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Polytrader
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://www.polytrader.ai/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                  <a
                    href="https://twitter.com/polytraderAI"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  AI-powered analytics platform that provides market sentiment
                  analysis and actionable insights for Polymarket traders.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_parsec.jpeg"
                  alt="Parsec Dashboard"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Parsec
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://parsec.fi/polymarket"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                  <a
                    href="https://twitter.com/parsec_finance"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Parsec provides real-time data analytics and insights for
                  Polymarkets, helping users make informed decisions.
                </p>
              </div>

              {/* Dune Analytics */}
              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_dune.jpeg"
                  alt="Dune Analytics"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Dune Analytics
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://dune.com/discover/content/popular?q=Polymarket"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                  <a
                    href="https://twitter.com/dune"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Community-driven analytics platform with several Polymarket
                  dashboards.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_tokenterminal.jpeg"
                  alt="Token Terminal"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Token Terminal
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://tokenterminal.com/explorer/studio/dashboards/c9dfe23e-b9da-4fbe-a063-5526d75e99e3"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                  <a
                    href="https://twitter.com/tokenterminal"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Comprehensive analytics dashboard for tracking Polymarket
                  metrics and performance data.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_theblock.jpeg"
                  alt="The Block"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  The Block
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://www.theblock.co/data/decentralized-finance/prediction-markets-and-betting"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                  <a
                    href="https://twitter.com/TheBlock__"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  In-depth analysis and data on prediction markets and betting
                  platforms, including Polymarket trends.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_blockworks.jpeg"
                  alt="Blockworks"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Blockworks
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://polymarket.blockworksresearch.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                  <a
                    href="https://twitter.com/blockworksres"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Research-driven insights and analysis of Polymarket data and
                  trends.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_polymarkettracker.jpeg"
                  alt="Polymarket Tracker"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Polymarket Tracker
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://polymarket-tracker.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Real-time tracking and monitoring of Polymarket positions and
                  user activity.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_operator.jpeg"
                  alt="Operator"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Operator
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://operator.io/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                  <a
                    href="https://twitter.com/operator_io"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Advanced trading tools and analytics platform for Polymarket
                  traders.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_futurenews.jpeg"
                  alt="Future News"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Future News
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://www.future.news/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Track Polymarket and the news together in real-time.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_betmoar.jpeg"
                  alt="Betmoar"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Betmoar
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://www.betmoar.fun/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>{' '}
                  <a
                    href="https://twitter.com/betmoardotfun"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Alternative prediction market platform with focus on sports,
                  politics, and cryptocurrency markets.
                </p>
              </div>

              <div className="bg-[#f8fafc] p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                <img
                  src="/screenshot_predictablefyi.jpeg"
                  alt="Predictable.fyi"
                  className="w-full h-48 object-cover mb-4"
                />
                <h2 className="text-2xl font-semibold mb-2 text-[#060759]">
                  Predictable.fyi
                </h2>
                <div className="flex items-center space-x-2 mb-3">
                  <a
                    href="https://predictable.fyi/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#060759] transition-colors inline-flex items-center hover:underline"
                  >
                    <Link className="w-4 h-4 text-[#060759]" />
                  </a>
                </div>
                <p className="text-[#060759] leading-relaxed">
                  Analytics platform providing prediction market data, charts
                  and optimal betting size calculations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
