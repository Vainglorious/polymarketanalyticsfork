import { Suspense } from 'react';
import Dashboard from '@/components/ui/Markets/Dashboard';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Prediction Markets Analytics | Polymarket Analytics',
  description:
    'Explore active and historical Polymarket prediction markets, analyze market performance, liquidity, and trading volumes for better trading decisions.',
  keywords:
    'Polymarket markets, prediction markets, market analytics, trading opportunities, market performance',
  openGraph: {
    title: 'Prediction Markets Analytics | Polymarket Analytics',
    description:
      'Explore active and historical Polymarket prediction markets, analyze market performance and trading volumes.',
    images: [
      {
        url: 'https://polymarketanalytics.com/opengraph-image.jpeg',
        width: 1200,
        height: 600,
        alt: 'Polymarket Markets Analytics Dashboard'
      }
    ]
  }
};

export default function MarketsPage() {
  return (
    <div>
      <Suspense>
        <Dashboard />
      </Suspense>
    </div>
  );
}
