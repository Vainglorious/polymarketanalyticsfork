import { Home } from '@/components/ui/Home/Home';
import { Citations } from '@/components/ui/Citations';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { HomePriceCards } from '@/components/ui/Home';

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Polymarket Analytics',
  url: 'https://polymarketanalytics.com',
  description:
    'Track top traders, explore markets, and access powerful analytics tools for Polymarket trading. Get detailed insights and performance metrics for informed decision-making.',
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
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate:
        'https://polymarketanalytics.com/markets/{search_term_string}'
    },
    'query-input': 'required name=search_term_string'
  }
};

export const metadata: Metadata = {
  title: 'Polymarket Analytics | Prediction Market Data and Insights',
  description:
    'Track top traders, explore markets, and access powerful analytics tools for Polymarket trading. Get detailed insights and performance metrics for informed decision-making.',
  keywords:
    'Polymarket Analytics, prediction markets, trading analytics, market insights, trader performance',
  openGraph: {
    type: 'website',
    url: getURL(),
    title: 'Polymarket Analytics | Comprehensive Market Data and Insights',
    description:
      'Track top traders, explore markets, and access powerful analytics tools for Polymarket trading.',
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
    canonical: getURL()
  },
  other: {
    'script:ld+json': JSON.stringify(websiteSchema)
  }
};

export default function IndexPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="bg-white">
        <Home />
        <Citations />
      </div>

      <div className="bg-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HomePriceCards />
        </div>
      </div>
    </main>
  );
}
