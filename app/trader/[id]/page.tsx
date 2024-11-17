import { Suspense } from 'react';
import Home from '@/components/ui/Dashboard/Pages/Traders/Traders';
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

export async function generateMetadata(
  { params, searchParams }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const traderData = await fetchTraderData(params.id);

  return {
    title: `${traderData.trader_name} - Trader Performance`,
    description: `View the complete trade history and performance of ${traderData.trader_name} on Polymarket.`
  };
}

async function fetchTraderData(id: string) {
  // Implement this function to fetch real trader data
  return {
    trader_name: `Trader ${id}`
  };
}

export default async function TraderPage({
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
      <Home
        user={user}
        products={products ?? []}
        subscription={subscription}
        initialTraderId={params.id}
      />
    </Suspense>
  );
}
