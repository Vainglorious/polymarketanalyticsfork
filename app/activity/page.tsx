import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Suspense } from 'react';
import Activity from '@/components/ui/Activity/Dashboard';

export const metadata: Metadata = {
  title: 'Activity | Polymarket Analytics',
  description:
    'Track Polymarket positions and trades. View recent activity, trading history, and position changes across markets.',
  alternates: {
    canonical: getURL('activity')
  },
  openGraph: {
    title: 'Activity | Polymarket Analytics',
    description:
      'Track Polymarket positions and trades. View recent activity, trading history, and position changes across markets.',
    url: getURL('activity'),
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
      '@type': 'WebPage',
      name: 'Polymarket Activity',
      description:
        'Track Polymarket positions and trades. View recent activity, trading history, and position changes across markets.',
      url: getURL('activity'),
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

export default function ActivityPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-100">
      <div className="bg-[#1652f0]">
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <h1 className="text-3xl font-bold text-white font-display">
            Activity
          </h1>
          <p className="text-white/80 text-base mt-1">
            Track positions and trades across Polymarket
          </p>
        </section>
      </div>
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto pt-2 pb-8 px-4 sm:px-6 lg:px-8">
          <Suspense fallback={<div></div>}>
            <Activity />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
