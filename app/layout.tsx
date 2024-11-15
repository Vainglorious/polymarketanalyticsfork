import { Metadata, Viewport } from 'next';
import Footer from '@/components/ui/Footer';
import Navbar from '@/components/ui/Navbar';
import { Toaster } from '@/components/ui/Toasts/toaster';
import { PropsWithChildren, Suspense } from 'react';
import 'styles/main.css';
import { Analytics } from '@vercel/analytics/react';

export const metadata: Metadata = {
  metadataBase: new URL('https://polymarketanalytics.com'),
  title:
    'Polymarket Analytics | Comprehensive Prediction Market Data and Insights',
  description:
    'Explore in-depth Polymarket data, interactive dashboards, and advanced analytics. Get insights for informed decision-making in prediction markets.',
  keywords:
    'Polymarket Analytics, Polymarket Data, Polymarket trading analytics, Political prediction market data, Political prediction market analytics',
  openGraph: {
    type: 'website',
    url: 'https://polymarketanalytics.com',
    siteName: 'Polymarket Analytics',
    title: 'Polymarket Analytics | Comprehensive Market Data and Insights',
    description:
      'Explore in-depth Polymarket data, interactive dashboards, and advanced analytics for prediction markets.',
    locale: 'en_US',
    images: [
      {
        url: 'https://polymarketanalytics.com/opengraph-image.jpeg',
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Dashboard'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@PolymarketAnalytics',
    creator: '@Primo_Data'
  },
  authors: [{ name: 'Primo Data', url: 'https://primodata.com' }],
  robots: 'index, follow',
  alternates: {
    canonical: 'https://polymarketanalytics.com'
  }
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' }
  ]
};

export default async function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta
          httpEquiv="Cache-Control"
          content="no-cache, no-store, must-revalidate"
        />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="0" />
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <link
          rel="icon"
          type="image/png"
          sizes="48x48"
          href="/favicon-48x48.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
      </head>
      <body className="">
        <Navbar />
        <main
          id="skip"
          className="min-h-[calc(90dvh-4rem)] md:min-h[calc(90dvh-5rem)] bg-gray-100"
        >
          {children}
          <Analytics />
        </main>
        <Footer />
        <Suspense>
          <Toaster />
        </Suspense>
      </body>
    </html>
  );
}
