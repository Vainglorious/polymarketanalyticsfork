import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import { Loader2 } from 'lucide-react';

// Use dynamic import with SSR disabled for better initial load performance
const TerminalPriceTable = dynamic(
  () =>
    import('@/components/ui/Terminal/TerminalPriceTable').then((mod) => ({
      default: mod.TerminalPriceTable
    })),
  {
    ssr: false,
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
        <Suspense
          fallback={
            <div className="flex items-center justify-center w-full min-h-screen">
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
    </main>
  );
}
