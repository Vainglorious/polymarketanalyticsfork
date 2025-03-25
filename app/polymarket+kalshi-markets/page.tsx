import { Dashboard as CombinedMarketsDashboard } from '@/components/ui/CombinedMarkets/Dashboard';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Polymarket + Kalshi | Prediction Markets',
  description:
    'Explore and analyze combined prediction markets from Polymarket and Kalshi. View market statistics, prices, and historical data.',
  alternates: {
    canonical: getURL('combined-markets')
  },
  openGraph: {
    title: 'Polymarket + Kalshi | Prediction Markets',
    description:
      'Explore and analyze combined prediction markets from Polymarket and Kalshi. View market statistics, prices, and historical data.',
    url: getURL('combined-markets'),
    type: 'website',
    images: [
      {
        url: getURL('opengraph-image.jpeg'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Dashboard'
      }
    ]
  },
  other: {
    'script:ld+json': JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Polymarket + Kalshi Markets',
      description:
        'Explore and analyze combined prediction markets from Polymarket and Kalshi. View market statistics, prices, and historical data.',
      url: getURL('combined-markets'),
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
          url: 'https://polymarketanalytics.com/apple-touch-icon.png',
          width: 180,
          height: 180
        }
      }
    })
  }
};

export default function CombinedMarketsPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="w-full pt-12 pb-6 px-4 sm:px-6 lg:px-8 bg-[#1652f0]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 sm:mb-6 text-white">
              Polymarket + Kalshi Markets
            </h1>
            <p className="text-xl text-white/80 mb-6">
              Explore 60,000+ prediction markets from the world's leading
              platforms.
            </p>
          </div>
        </div>
      </div>
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <Suspense fallback={<div></div>}>
            <CombinedMarketsDashboard />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
