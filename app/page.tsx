import { Home } from '@/components/ui/Home/Home';
import { Citations } from '@/components/ui/Citations';
import { DashboardTabs } from '@/components/ui/Tabs/DashboardTabs';
import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';

export const metadata: Metadata = {
  title: 'Polymarket Analytics | Prediction Market Data and Insights',
  description:
    'Track top traders, explore markets, and access powerful analytics tools for Polymarket trading. Get detailed insights and performance metrics for informed decision-making.',
  keywords:
    'Polymarket Analytics, prediction markets, trading analytics, market insights, trader performance',
  openGraph: {
    title: 'Polymarket Analytics | Comprehensive Market Data and Insights',
    description:
      'Track top traders, explore markets, and access powerful analytics tools for Polymarket trading.',
    images: [
      {
        url: getURL('opengraph-image.jpeg'),
        width: 1200,
        height: 600,
        alt: 'Polymarket Analytics Dashboard'
      }
    ]
  },
  alternates: {
    canonical: getURL()
  }
};

export default function IndexPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      <div className="bg-white">
        <Home />
        <Citations />
      </div>
      <div className="bg-gray-100">
        <DashboardTabs />
      </div>
    </main>
  );
}
