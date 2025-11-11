import { Metadata, Viewport } from 'next';
import Footer from '@/components/ui/Footer/Footer';
import Navbar from '@/components/ui/Navbar/Navbar';
import { Toaster } from '@/components/ui/Toasts/toaster';
import { PropsWithChildren, Suspense } from 'react';
import 'styles/main.css';
import { Analytics } from '@vercel/analytics/react';
import { getURL } from '@/utils/helpers';
import { Providers } from '@/components/ui/providers';
import { GoogleTagManager } from '@next/third-parties/google';

const GTM_ID = 'GTM-NLM7SLX5';

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Polymarket Analytics',
  url: 'https://polymarketanalytics.com',
  logo: {
    '@type': 'ImageObject',
    url: 'https://polymarketanalytics.com/apple-touch-icon-v2.png',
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
  icons: {
    icon: [
      { url: '/favicon-16x16-v2.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32-v2.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48x48-v2.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-v2.ico', sizes: 'any' }
    ],
    apple: [
      { url: '/apple-touch-icon-v2.png', sizes: '180x180', type: 'image/png' }
    ]
  },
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
        url: getURL('opengraph-image.jpeg?v=3'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Dashboard'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@poly_data',
    creator: '@Primo_Data',
    title: 'Polymarket Analytics | Prediction Market Data and Insights',
    description:
      'Explore in-depth Polymarket data, interactive dashboards, and advanced analytics for prediction markets.',
    images: [getURL('opengraph-image.jpeg?v=3')]
  },
  alternates: {
    canonical: getURL()
  },
  authors: [{ name: 'Primo Data', url: 'https://primodata.org' }],
  robots: 'index, follow'
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'black' },
    { media: '(prefers-color-scheme: dark)', color: 'black' }
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover'
};

export default async function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en" suppressHydrationWarning className="bg-white">
      <GoogleTagManager gtmId={GTM_ID} />
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema)
          }}
        />
      </head>
      <body className="bg-gray-100">
        <Providers>
          <Navbar />
          <main
            id="skip"
            className="min-h-[calc(90dvh-4rem)] md:min-h[calc(90dvh-5rem)] overflow-x-hidden bg-gray-100"
          >
            {children}
            {process.env.NODE_ENV === 'production' && <Analytics />}
          </main>
          <Footer />
          <Suspense>
            <Toaster />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
