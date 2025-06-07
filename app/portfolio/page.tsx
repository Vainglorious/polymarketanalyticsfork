import { Suspense } from 'react';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import PortfolioDetail from '@/components/ui/Portfolio/Detail';

const portfolioSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Polymarket & Crypto Portfolio Tracker',
  url: 'https://polymarketanalytics.com/portfolio',
  description:
    'Build custom portfolios by combining multiple Polymarket traders and crypto wallets into a single view. Track positions, PnL, and crypto holdings across Ethereum, Polygon, Base, and Solana blockchains.',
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
  isPartOf: {
    '@type': 'WebSite',
    name: 'Polymarket Analytics',
    url: 'https://polymarketanalytics.com'
  }
};

export const metadata: Metadata = {
  title: 'Polymarket & Crypto Portfolio Tracker | Polymarket Analytics',
  description:
    'Build custom portfolios by combining multiple Polymarket traders and crypto wallets into a single view. Track positions, PnL, and crypto holdings across Ethereum, Polygon, Base, and Solana blockchains.',
  keywords:
    'Polymarket portfolio, crypto tracker, portfolio tracker, Polymarket traders, Ethereum wallet tracker, Solana wallet tracker, EVM wallets, blockchain analytics',
  openGraph: {
    type: 'website',
    url: getURL('portfolio'),
    siteName: 'Polymarket Analytics',
    title: 'Polymarket & Crypto Portfolio Tracker | Polymarket Analytics',
    description:
      'Build custom portfolios by combining multiple Polymarket traders and crypto wallets into a single view. Track positions, PnL, and crypto holdings across Ethereum, Polygon, Base, and Solana blockchains.',
    images: [
      {
        url: getURL('opengraph-image.jpeg?v=3'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Dashboard'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@poly_data',
    creator: '@Primo_Data',
    title: 'Polymarket & Crypto Portfolio Tracker | Polymarket Analytics',
    description:
      'Build custom portfolios by combining multiple Polymarket traders and crypto wallets into a single view. Track positions, PnL, and crypto holdings across Ethereum, Polygon, Base, and Solana blockchains.',
    images: [getURL('opengraph-image.jpeg?v=3')]
  },
  alternates: {
    canonical: getURL('portfolio')
  },
  other: {
    'script:ld+json': JSON.stringify(portfolioSchema)
  }
};

// Chain color map for header icons
const chainColorMap: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  ethereum: {
    bg: 'bg-slate-200',
    text: 'text-slate-800',
    border: 'border border-slate-300'
  },
  base: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border border-blue-300'
  },
  arbitrum: {
    bg: 'bg-indigo-100',
    text: 'text-indigo-800',
    border: 'border border-indigo-300'
  },
  optimism: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border border-red-200'
  },
  bnb: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    border: 'border border-yellow-300'
  },
  polygon: {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border border-purple-300'
  },
  solana: {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border border-purple-300'
  },
  default: {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border border-gray-300'
  }
};

export default async function PortfolioPage() {
  return (
    <div>
      {/* Header Section - Simplified with Blue Background */}
      <div className="bg-[#191919] text-white border-b border-blue-700 pt-6 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h1 className="text-3xl font-bold text-white font-display">
                Portfolio Tracker
              </h1>
              <p className="text-blue-100 text-base my-1">
                View Polymarket positions and crypto assets across multiple
                accounts and wallets.
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                {/* Polymarket as a standalone item */}
                <div
                  className="inline-flex items-center p-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300 transition-colors shadow-sm"
                  title="Polymarket Prediction Market Platform"
                >
                  <img
                    src="/polymarket-icon.png"
                    alt="Polymarket logo"
                    className="w-3.5 h-3.5 rounded-full"
                  />
                </div>
                {/* Chain assets */}
                {[
                  { name: 'Solana', chainId: 'solana' },
                  { name: 'Ethereum', chainId: 'ethereum' },
                  { name: 'Polygon', chainId: 'polygon' },
                  { name: 'Base', chainId: 'base' },
                  { name: 'BNB', chainId: 'bnb' }
                ].map((chain) => {
                  const logoChainName =
                    chain.chainId === 'bnb' ? 'bsc' : chain.chainId;
                  const chainLogoUrl = `https://dd.dexscreener.com/ds-data/chains/${logoChainName}.png`;
                  const styles =
                    chainColorMap[chain.chainId] || chainColorMap.default;
                  return (
                    <div
                      key={chain.chainId}
                      className={`inline-flex items-center justify-center p-0.5 rounded-full  ${styles.bg} ${styles.text} ${styles.border} transition-colors shadow-sm`}
                      title={`${chain.name} blockchain`}
                    >
                      <img
                        src={chainLogoUrl}
                        alt={`${chain.name} logo`}
                        className="w-3.5 h-3.5 rounded-full"
                      />
                    </div>
                  );
                })}
                <span className="text-xs text-blue-100 ml-1 italic">
                  and 50+ other chains!
                </span>
              </div>
            </div>
            {/* Remove the Save/Load buttons from here */}
          </div>
        </div>
      </div>
      <Suspense
        fallback={<div className="p-4">Loading portfolio builder...</div>}
      >
        <PortfolioDetail />
      </Suspense>
    </div>
  );
}
