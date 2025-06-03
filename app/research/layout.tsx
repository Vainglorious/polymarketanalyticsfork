import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

const researchSchema = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Polymarket Research | Polymarket Analytics',
  description:
    'Expert analysis, insights and news about Polymarket trading and markets from experienced traders and researchers.',
  url: 'https://polymarketanalytics.com/research',
  isPartOf: {
    '@type': 'WebSite',
    name: 'Polymarket Analytics',
    url: 'https://polymarketanalytics.com'
  },
  about: {
    '@type': 'Thing',
    name: 'Polymarket'
  }
};

export const metadata: Metadata = {
  title: 'Polymarket Research & Insights | Polymarket Analytics',
  description:
    'Expert analysis, insights and news about Polymarket trading and markets from experienced traders and researchers.',
  keywords:
    'Polymarket research, Polymarket analysis, Polymarket strategies, Polymarket insights, Polymarket news, Polymarket traders, Polymarket markets',
  openGraph: {
    type: 'website',
    url: getURL('research'),
    siteName: 'Polymarket Analytics',
    title: 'Polymarket Research & Insights | Polymarket Analytics',
    description:
      'Expert analysis, insights and news about Polymarket trading and markets from experienced traders and researchers.',
    images: [
      {
        url: getURL('opengraph-image.jpeg?v=3'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Research'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Polymarket Research & Insights | Polymarket Analytics',
    description:
      'Expert analysis, insights and news about Polymarket trading and markets from experienced traders and researchers.',
    images: [getURL('opengraph-image.jpeg?v=3')]
  },
  alternates: {
    canonical: getURL('research')
  },
  other: {
    'script:ld+json': JSON.stringify(researchSchema)
  }
};

export default function ResearchLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-100">
      <main className="flex-1">{children}</main>
    </div>
  );
}
