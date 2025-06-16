// import { Dashboard as MarketsDashboard } from '@/components/ui/Markets/Dashboard';
import { Dashboard as MarketsDashboard } from '@/components/ui/CombinedMarkets/Dashboard';

import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Markets | Polymarket Analytics',
  description:
    'Explore and analyze Polymarket prediction markets. View market statistics, trading volumes, and historical data.',
  alternates: {
    canonical: getURL('markets')
  },
  openGraph: {
    title: 'Markets | Polymarket Analytics',
    description:
      'Explore and analyze Polymarket prediction markets. View market statistics, trading volumes, and historical data.',
    url: getURL('markets'),
    type: 'website',
    siteName: 'Polymarket Analytics',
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
    title: 'Markets | Polymarket Analytics',
    description:
      'Explore and analyze Polymarket prediction markets. View market statistics, trading volumes, and historical data.',
    images: [getURL('opengraph-image.jpeg?v=3')]
  },
  other: {
    'script:ld+json': JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Polymarket Markets',
      description:
        'Explore and analyze Polymarket prediction markets. View market statistics, trading volumes, and historical data.',
      url: getURL('markets'),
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
      }
    })
  }
};

export default function MarketsPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="bg-[#191919]">
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <h1 className="text-3xl font-bold text-white font-display">
            Markets
          </h1>
          <p className="text-white/80 text-base mt-1">
            Explore prediction markets across Polymarket, Kalshi, and Limitless
          </p>
        </section>
      </div>
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <Suspense
          fallback={<div className="text-center py-10">Loading markets...</div>}
        >
          <MarketsDashboard />
        </Suspense>
      </div>
    </main>
  );
}
