import { Dashboard as TradersDashboard } from '@/components/ui/Traders/Dashboard';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Traders | Polymarket Analytics',
  description:
    'Track and analyze top Polymarket traders. View trader performance, statistics, and historical trading data.',
  alternates: {
    canonical: getURL('traders')
  },
  openGraph: {
    title: 'Traders | Polymarket Analytics',
    description:
      'Track and analyze top Polymarket traders. View trader performance, statistics, and historical trading data.',
    url: getURL('traders'),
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
      name: 'Polymarket Traders',
      description:
        'Track and analyze top Polymarket traders. View trader performance, statistics, and historical trading data.',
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
          url: 'https://polymarketanalytics.com/apple-touch-icon.png',
          width: 180,
          height: 180
        }
      }
    })
  }
};

export default function TradersPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="w-full pt-8 pb-4 px-4 sm:px-6 lg:px-8 bg-[#1652f0]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 sm:mb-3 text-white">
              Traders
            </h1>
            <p className="text-lg text-white/80 mb-2">
              Complete leaderboard of all Polymarket traders
            </p>
          </div>
        </div>
      </div>
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-[#1652f0]" />
              </div>
            }
          >
            <TradersDashboard />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
