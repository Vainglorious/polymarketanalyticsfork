import { Dashboard as CreatorsDashboard } from '@/components/ui/Creators/Dashboard';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

export const metadata: Metadata = {
  title: 'Creators | Polymarket Analytics',
  description:
    'Discover and analyze Polymarket creators. Track creator statistics, market performance, and historical data.',
  alternates: {
    canonical: getURL('creators')
  },
  openGraph: {
    title: 'Creators | Polymarket Analytics',
    description:
      'Discover and analyze Polymarket creators. Track creator statistics, market performance, and historical data.',
    url: getURL('creators'),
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
    title: 'Creators | Polymarket Analytics',
    description:
      'Discover and analyze Polymarket creators. Track creator statistics, market performance, and historical data.',
    images: [getURL('opengraph-image.jpeg?v=3')]
  },
  other: {
    'script:ld+json': JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Polymarket Creators',
      description:
        'Discover and analyze Polymarket creators. Track creator statistics, market performance, and historical data.',
      url: getURL('creators'),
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

export default function CreatorsPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="w-full pt-8 pb-4 px-4 sm:px-6 lg:px-8 bg-[#191919]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 sm:mb-3 text-white">
              Creators
            </h1>
            <p className="text-lg text-white/80 mb-2">
              Discover Polymarket market creators
            </p>
          </div>
        </div>
      </div>
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <CreatorsDashboard />
        </div>
      </div>
    </main>
  );
}
