import { Dashboard as CreatorsDashboard } from '@/components/ui/Creators/Dashboard';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

export const metadata: Metadata = {
  title: 'Creators | Polymarket Analytics',
  description:
    'Discover and analyze Polymarket and Xcreators. Track creator statistics, market performance, and historical data.',
  alternates: {
    canonical: getURL('creators')
  },
  openGraph: {
    title: 'X Creators | Polymarket Analytics',
    description:
      'Discover and analyze Polymarket and X creators. Track creator statistics, market performance, and historical data.',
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
      'Discover and analyze Polymarket and X creators. Track creator statistics, market performance, and historical data.',
    images: [getURL('opengraph-image.jpeg?v=3')]
  },
  other: {
    'script:ld+json': JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Polymarket Creators',
      description:
        'Discover and analyze Polymarket and X creators. Track creator statistics, market performance, and historical data.',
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
      <div className="bg-[#191919]">
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <h1 className="text-3xl font-bold text-white font-display">
            <img
              src="/twitter.svg"
              alt=""
              className="inline-block h-6 w-6 invert filter mb-1 mr-2"
            />
            Creators
          </h1>
          <p className="text-white/80 text-base mt-1">
            Discover Polymarket market creators on{' '}
            <img
              src="/twitter.svg"
              alt=""
              className="inline-block h-3 w-3 invert filter ml-1"
            />
          </p>
        </section>
      </div>
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto pb-8">
          <CreatorsDashboard />
        </div>
      </div>
    </main>
  );
}
