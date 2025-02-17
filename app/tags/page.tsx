import { Dashboard as TagsDashboard } from '@/components/ui/Tags/Dashboard';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

export const metadata: Metadata = {
  title: 'Tags | Polymarket Analytics',
  description:
    'Browse and analyze Polymarket tags. Explore market categories, tag statistics, and related data.',
  alternates: {
    canonical: getURL('tags')
  },
  openGraph: {
    title: 'Tags | Polymarket Analytics',
    description:
      'Browse and analyze Polymarket tags. Explore market categories, tag statistics, and related data.',
    url: getURL('tags'),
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
      name: 'Polymarket Tags',
      description:
        'Browse and analyze Polymarket tags. Explore market categories, tag statistics, and related data.',
      url: getURL('tags'),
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

export default function TagsPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="w-full pt-12 pb-6 px-4 sm:px-6 lg:px-8 bg-[#1652f0]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 sm:mb-6 text-white">
              Tags
            </h1>
            <p className="text-xl text-white/80 mb-6">
              Browse Polymarket categories for markets
            </p>
          </div>
        </div>
      </div>
      <div className="bg-gray-100">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <TagsDashboard />
        </div>
      </div>
    </main>
  );
}
