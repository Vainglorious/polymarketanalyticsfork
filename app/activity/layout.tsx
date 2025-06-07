import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

export const metadata: Metadata = {
  title: 'Activity | Polymarket Analytics',
  description:
    'Track Polymarket positions, trades, deposits, and withdrawals. View recent activity, trading history, and position changes across markets.',
  alternates: {
    canonical: getURL('activity')
  },
  openGraph: {
    title: 'Activity | Polymarket Analytics',
    description:
      'Track Polymarket positions, trades, deposits, and withdrawals. View recent activity, trading history, and position changes across markets.',
    url: getURL('activity'),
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
  other: {
    'script:ld+json': JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Polymarket Activity',
      description:
        'Track Polymarket positions, trades, deposits, and withdrawals. View recent activity, trading history, and position changes across markets.',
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
          url: 'https://polymarketanalytics.com/apple-touch-icon-v2.png',
          width: 180,
          height: 180
        }
      }
    })
  }
};

export default function ActivityLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
