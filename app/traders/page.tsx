import { Suspense } from 'react';
import Dashboard from '@/components/ui/Traders/Dashboard';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Top Traders Analytics | Polymarket Analytics',
  description:
    'Track and analyze top Polymarket traders, view detailed trading histories, performance metrics, and trading patterns for informed decision-making.',
  keywords:
    'Polymarket traders, trading analytics, trader performance, trading history, prediction markets',
  openGraph: {
    title: 'Top Traders Analytics | Polymarket Analytics',
    description:
      'Track and analyze top Polymarket traders, view detailed trading histories and performance metrics.',
    images: [
      {
        url: 'https://polymarketanalytics.com/opengraph-image.jpeg',
        width: 1200,
        height: 600,
        alt: 'Polymarket Traders Analytics Dashboard'
      }
    ]
  }
};

export default function TradersPage() {
  return (
    <div>
      <Suspense>
        <Dashboard />
      </Suspense>
    </div>
  );
}
