import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Price Ticker Widget - Polymarket Analytics',
  description:
    'Embed live Polymarket prediction market prices on your website with our customizable ticker widget',
  openGraph: {
    title: 'Price Ticker Widget - Polymarket Analytics',
    description:
      'Embed live Polymarket prediction market prices on your website',
    siteName: 'Polymarket Analytics',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Price Ticker Widget - Polymarket Analytics',
    description:
      'Embed live Polymarket prediction market prices on your website',
    site: '@poly_data'
  }
};

export default function WidgetLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
