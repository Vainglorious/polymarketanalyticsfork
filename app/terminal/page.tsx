import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Loader2 } from 'lucide-react';

// Use dynamic import with SSR enabled for better SEO
const TerminalPriceTable = dynamic(
  () =>
    import('@/components/ui/Terminal/TerminalPriceTable').then((mod) => ({
      default: mod.TerminalPriceTable
    })),
  {
    ssr: true,
    loading: () => (
      <div className="flex items-center justify-center w-full min-h-screen">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Loading terminal data...
          </p>
        </div>
      </div>
    )
  }
);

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
      <div className="bg-gray-100 min-h-screen">
        <div className="max-w-[1600px] px-4 py-4">
          <div className="flex flex-col">
            {/* Header */}
            <div className="sr-only">
              <h1 className="text-3xl font-bold text-gray-900">
                Polymarket Price Terminal
              </h1>
              <p className="text-gray-600 mt-2">
                Filter, search, and sort through all Polymarket prediction
                market prices.
              </p>
            </div>

            {/* Terminal Table */}
            <Suspense
              fallback={
                <div className="flex items-center justify-center w-full min-h-[400px]">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">
                      Loading terminal data...
                    </p>
                  </div>
                </div>
              }
            >
              <TerminalPriceTable />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}
