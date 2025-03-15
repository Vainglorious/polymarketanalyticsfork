import { TerminalPriceTable } from '@/components/ui/Terminal/TerminalPriceTable';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

export const metadata: Metadata = {
  title: 'Polymarket Terminal | Real-time Market Data',
  description:
    'Access real-time price data and market movements for Polymarket prediction markets. Filter by events, markets, outcomes, and price ranges.',
  keywords:
    'Polymarket Terminal, prediction markets, real-time data, market prices, trading analytics',
  openGraph: {
    type: 'website',
    url: getURL('terminal'),
    title: 'Polymarket Terminal | Real-time Market Data',
    description:
      'Access real-time price data and market movements for Polymarket prediction markets.',
    images: [
      {
        url: getURL('opengraph-image.jpeg'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Terminal Dashboard'
      }
    ]
  },
  alternates: {
    canonical: getURL('terminal')
  }
};

export default function TerminalPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="bg-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-6 text-gray-900">
            Polymarket Terminal
          </h1>
          <p className="text-gray-600 mb-8">
            Real-time price data and market movements for Polymarket prediction
            markets. Filter by events, markets, outcomes, and price ranges to
            find the information you need.
          </p>
          <TerminalPriceTable />
        </div>
      </div>
    </main>
  );
}
