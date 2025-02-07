import { Link } from 'lucide-react';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

export const metadata: Metadata = {
  title: 'Data & Tools | Polymarket Analytics',
  description:
    'Access a curated collection of powerful analytics tools, data platforms, and research resources for analyzing Polymarket prediction markets and trading data.',
  keywords:
    'Polymarket tools, trading analytics, prediction market tools, data analysis, research platforms',
  openGraph: {
    title: 'Data & Tools | Polymarket Analytics',
    description:
      'Access a curated collection of powerful analytics tools and data platforms for Polymarket trading.',
    images: [
      {
        url: getURL('opengraph-image.jpeg'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Tools Dashboard'
      }
    ]
  },
  alternates: {
    canonical: getURL('tools')
  }
};

export default function DataToolsPage() {
  return (
    <div className="bg-white">
      <div className="w-full pt-12 pb-6 px-4 sm:px-6 lg:px-8 bg-[#1652f0]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 sm:mb-6 text-white">
              Polymarket Data Tools
            </h1>
            <p className="text-xl text-white/80 mb-6">
              A curated collection of the most useful tools and platforms for
              analyzing Polymarket data.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Polymarket */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_polymarket.jpeg"
              alt="Polymarket Dashboard"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">
              Polymarket
            </h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://polymarket.com/dashboards/macro"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
              <a
                href="https://twitter.com/polymarket"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Dashboards created by Polymarket on selected markets and themes.
            </p>
          </div>

          {/* Goldsky */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_goldsky.jpeg"
              alt=""
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">Goldsky</h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://goldsky.com/blog/polymarket-dataset"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
              <a
                href="https://twitter.com/goldskyio"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Comprehensive datasets and tools for Polymarket researchers and
              analysts.{' '}
            </p>
          </div>

          {/* Dune Analytics */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_dune.jpeg"
              alt="Dune Analytics"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">
              Dune Analytics
            </h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://dune.com/discover/content/popular?q=Polymarket"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
              <a
                href="https://twitter.com/dune"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Community-driven analytics platform with several Polymarket
              dashboards.
            </p>
          </div>

          {/* Polytrader */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_polytrader.jpeg"
              alt="Polytrader"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">
              Polytrader
            </h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://www.polytrader.ai/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
              <a
                href="https://twitter.com/polytraderAI"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              AI-powered analytics platform that provides market sentiment
              analysis and actionable insights for Polymarket traders.
            </p>
          </div>

          {/* Parsec */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_parsec.jpeg"
              alt="Parsec Dashboard"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">Parsec</h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://parsec.fi/polymarket"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
              <a
                href="https://twitter.com/parsec_finance"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Parsec provides real-time data analytics and insights for
              Polymarkets, helping users make informed decisions.
            </p>
          </div>

          {/* Betmoar */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_betmoar.jpeg"
              alt="Betmoar Dashboard"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">Betmoar</h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://betmoar.fun/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
              <a
                href="https://twitter.com/betmoardotfun"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Platform for betting on Polymarket along with analytics.
            </p>
          </div>

          {/* The Block */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_theblock.jpeg"
              alt="The Block"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">
              The Block
            </h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://www.theblock.co/data/decentralized-finance/prediction-markets-and-betting"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
              <a
                href="https://twitter.com/TheBlock__"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              In-depth analysis and data on prediction markets and betting
              platforms, including Polymarket trends.
            </p>
          </div>

          {/* Blockworks */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_blockworks.jpeg"
              alt="Blockworks"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">
              Blockworks
            </h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://polymarket.blockworksresearch.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
              <a
                href="https://twitter.com/blockworksres"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Research-driven insights and analysis of Polymarket data and
              trends.
            </p>
          </div>

          {/* Polymarket Tracker */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_polymarkettracker.jpeg"
              alt="Polymarket Tracker"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">
              Polymarket Tracker
            </h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://polymarket-tracker.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Real-time tracking and monitoring of Polymarket positions and user
              activity.
            </p>
          </div>

          {/* Operator */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_operator.jpeg"
              alt="Operator"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">Operator</h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://operator.io/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
              <a
                href="https://twitter.com/operator_io"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Advanced trading tools and analytics platform for Polymarket
              traders.
            </p>
          </div>

          {/* Future News */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_futurenews.jpeg"
              alt="Future News"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">
              Future News
            </h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://future.news/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Track Polymarket and the news together in real-time.
            </p>
          </div>

          {/* Predictable.fyi */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_predictablefyi.jpeg"
              alt="Predictable.fyi"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">
              Predictable.fyi
            </h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://predictable.fyi/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Analytics platform providing prediction market data, charts and
              optimal betting size calculations.
            </p>
          </div>

          {/* Token Terminal */}
          <div className="bg-white/95 p-6 border-2 border-white/20  transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
            <img
              src="/screenshot_tokenterminal.jpeg"
              alt="Token Terminal"
              className="w-full h-48 object-cover mb-4"
            />
            <h2 className="text-2xl font-semibold mb-2 text-black">
              Token Terminal
            </h2>
            <div className="flex items-center space-x-2 mb-3">
              <a
                href="https://tokenterminal.com/explorer/studio/dashboards/c9dfe23e-b9da-4fbe-a063-5526d75e99e3"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <Link className="w-4 h-4 text-black" />
              </a>
              <a
                href="https://twitter.com/tokenterminal"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1652f0] transition-colors inline-flex items-center"
              >
                <img src="/twitter.svg" alt="Twitter" className="w-4 h-4" />
              </a>
            </div>
            <p className="text-gray-600 leading-relaxed">
              High level analytics & dashboards for Polymarket.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
