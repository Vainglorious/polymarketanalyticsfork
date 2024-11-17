import { Suspense } from 'react';
import Markets from '@/components/ui/Dashboard/Pages/Markets/Markets';
import { createClient } from '@/utils/supabase/server';
import {
  getProducts,
  getSubscription,
  getUser
} from '@/utils/supabase/queries';
import { Loader2 } from 'lucide-react';
import { Metadata, ResolvingMetadata } from 'next';

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

type MarketData = {
  event_title: string;
  // Add other properties as needed
};

export async function generateMetadata(
  { params, searchParams }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const marketData = await fetchMarketData(params.id);

  return {
    title: `${marketData.event_title} - Market Performance`,
    description: `View the complete market data and trader performance for ${marketData.event_title} on Polymarket.`
  };
}

async function fetchMarketData(id: string): Promise<MarketData> {
  // Implement this function to fetch real market data
  return {
    event_title: `Market ${id}`
  };
}

export default async function MarketPage({
  params
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const [user, products, subscription] = await Promise.all([
    getUser(supabase),
    getProducts(supabase),
    getSubscription(supabase)
  ]);

  return (
    <Suspense fallback={<Loader2 className="h-32 w-32 animate-spin" />}>
      <Markets
        user={user}
        products={products ?? []}
        subscription={subscription}
        eventId={params.id}
      />
    </Suspense>
  );
}
