import { Suspense } from 'react';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import PortfolioDetail from '@/components/ui/Portfolio/Detail';
import PasswordProtection from '../../components/PasswordProtection';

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
      url: 'https://polymarketanalytics.com/apple-touch-icon.png',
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
    title: 'Polymarket & Crypto Portfolio Tracker | Polymarket Analytics',
    description:
      'Build custom portfolios by combining multiple Polymarket traders and crypto wallets into a single view. Track positions, PnL, and crypto holdings across Ethereum, Polygon, Base, and Solana blockchains.',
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
    canonical: getURL('portfolio')
  },
  other: {
    'script:ld+json': JSON.stringify(portfolioSchema)
  }
};

export default async function PortfolioPage() {
  return (
    <div>
      <Suspense
        fallback={<div className="p-4">Loading portfolio builder...</div>}
      >
        <PasswordProtection>
          <PortfolioDetail />
        </PasswordProtection>
      </Suspense>
    </div>
  );
}
