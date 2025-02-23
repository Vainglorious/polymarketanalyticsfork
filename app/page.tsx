import { Home } from '@/components/ui/Home/Home';
import { Citations } from '@/components/ui/Citations';
import { Dashboard as PricesDashboard } from '@/components/ui/Prices/Dashboard';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Card, CardContent } from '@/components/ui/card';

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
      <div className="bg-gray-100">
        <div className="mt-4">
          <div >
            <Card className="bg-card/50 backdrop-blur-xl border-border/5 rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500">
              <CardContent className="p-0">
                <PricesDashboard />
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </main>
  );
}
