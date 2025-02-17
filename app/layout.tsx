import { Metadata, Viewport } from 'next';
import Footer from '@/components/ui/Footer';
import Navbar from '@/components/ui/Navbar/Navbar';
import { Toaster } from '@/components/ui/Toasts/toaster';
import { PropsWithChildren, Suspense } from 'react';
import 'styles/main.css';
import { Analytics } from '@vercel/analytics/react';
import { getURL } from '@/utils/helpers';

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Polymarket Analytics',
  url: 'https://polymarketanalytics.com',
  logo: {
    '@type': 'ImageObject',
    url: 'https://polymarketanalytics.com/apple-touch-icon.png',
    width: 180,
    height: 180
  },
  description:
    'Comprehensive analytics and insights platform for Polymarket prediction markets',
  sameAs: ['https://x.com/poly_data'],
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'US'
  }
};

export const metadata: Metadata = {
  metadataBase: new URL('https://polymarketanalytics.com'),
  title: 'Polymarket Analytics | Prediction Market Data and Insights',
  description:
    'Explore in-depth Polymarket data, interactive dashboards, and advanced analytics. Get insights for informed decision-making in prediction markets.',
  keywords:
    'Polymarket Analytics, Polymarket Data, Polymarket trading analytics, Political prediction market data, Political prediction market analytics',
  openGraph: {
    type: 'website',
    url: getURL(),
    siteName: 'Polymarket Analytics',
    title: 'Polymarket Analytics | Prediction Market Data and Insights',
    description:
      'Explore in-depth Polymarket data, interactive dashboards, and advanced analytics for prediction markets.',
    locale: 'en_US',
    images: [
      {
        url: getURL('opengraph-image.jpeg'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Dashboard'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@PolymarketAnalytics',
    creator: '@Primo_Data',
    title: 'Polymarket Analytics | Prediction Market Data and Insights',
    description:
      'Explore in-depth Polymarket data, interactive dashboards, and advanced analytics for prediction markets.',
    images: [getURL('opengraph-image.jpeg')]
  },
  alternates: {
    canonical: getURL()
  },
  authors: [{ name: 'Primo Data', url: 'https://primodata.com' }],
  robots: 'index, follow'
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'black' },
    { media: '(prefers-color-scheme: dark)', color: 'black' }
  ]
};

export default async function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en" suppressHydrationWarning className="bg-white">
      <head>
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema)
          }}
        />
      </head>
      <body className="bg-gray-100">
        <Navbar />
        <main
          id="skip"
          className="min-h-[calc(90dvh-4rem)] md:min-h[calc(90dvh-5rem)] overflow-x-hidden"
        >
          {children}
          {process.env.NODE_ENV === 'production' && (
            <Analytics
              beforeSend={(event) => {
                // Check if the user agent contains Ahrefs
                const userAgent = window.navigator.userAgent.toLowerCase();
                if (userAgent.includes('ahref')) {
                  return null; // Don't send the event
                }
                return event;
              }}
            />
          )}
        </main>
        <Footer />
        <Suspense>
          <Toaster />
        </Suspense>
      </body>
    </html>
  );
}
