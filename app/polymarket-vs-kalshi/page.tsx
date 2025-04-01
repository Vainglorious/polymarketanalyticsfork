import { Dashboard as CombinedMarketsDashboard } from '@/components/ui/CombinedMarkets/Dashboard';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Polymarket vs. Kalshi | Prediction Markets',
  description:
    "Compare prices and analyze 60k+ prediction markets across Polymarket and Kalshi. Get real-time market data and insights from the world's leading platforms.",
  alternates: {
    canonical: getURL('polymarket-vs-kalshi')
  },
  openGraph: {
    title: 'Polymarket vs. Kalshi | Prediction Markets',
    description:
      "Compare prices and analyze 60k+ prediction markets across Polymarket and Kalshi. Get real-time market data and insights from the world's leading platforms.",
    url: getURL('polymarket-vs-kalshi'),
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
      name: 'Polymarket vs. Kalshi',
      description:
        "Compare prices and analyze 60k+ prediction markets across Polymarket and Kalshi. Get real-time market data and insights from the world's leading platforms.",
      url: getURL('polymarket-vs-kalshi'),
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
      <div className="w-full pt-8 pb-4 px-4 sm:px-6 lg:px-8 bg-[#1652f0]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 sm:mb-3 text-white">
              Polymarket vs. Kalshi
            </h1>
            <p className="text-lg text-white/80 mb-2 px-48">
              Browse 60k+ prediction markets and compare prices across the
              world's leading platforms.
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
