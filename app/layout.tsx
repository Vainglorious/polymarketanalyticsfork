import { Metadata } from 'next';
import Footer from '@/components/ui/Footer';
import Navbar from '@/components/ui/Navbar';
// import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/Toasts/toaster';
import { PropsWithChildren, Suspense } from 'react';
import { getURL } from '@/utils/helpers';
import 'styles/main.css';
import { Analytics } from '@vercel/analytics/react';

const title = 'Primo Analytics';
const description = 'Polymarket data, dashboard, and analytics.';

export const metadata: Metadata = {
  metadataBase: new URL('https://polymarketanalytics.com'),
  title: 'Polymarket Analytics',
  description: 'In depth analytics for Polymarket.',
  keywords: 'Polymarket Analytics, Polymarket Data',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'white' }
  ],
  openGraph: {
    type: 'website',
    url: 'https://polymarketanalytics.com',
    siteName: 'Polymarket Analytics',
    locale: 'en_US'
  },
  authors: { name: 'Primo Data' }
};

export default async function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/polymarket.svg" />
      </head>
      <body className="">
        <Navbar />
        <main
          id="skip"
          className="min-h-[calc(100dvh-4rem)] md:min-h[calc(100dvh-5rem)] bg-gray-100"
        >
          {/* <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
          > */}

          {children}
          <Analytics />
        </main>
        <Footer />
        <Suspense>
          <Toaster />
        </Suspense>
        {/* </ThemeProvider> */}
      </body>
    </html>
  );
}
