import { Suspense } from 'react';
import Home from '@/components/ui/Home/Home';
import { createClient } from '@/utils/supabase/server';
import {
  getProducts,
  getSubscription,
  getUser
} from '@/utils/supabase/queries';
import { Loader2 } from 'lucide-react';

export default async function Page({
  searchParams
}: {
  searchParams: { trader?: string };
}) {
  const supabase = createClient();
  const [user, products, subscription] = await Promise.all([
    getUser(supabase),
    getProducts(supabase),
    getSubscription(supabase)
  ]);

  const traderId = searchParams.trader || undefined;

  return (
    <Suspense fallback={<Loader2 className="h-32 w-32 animate-spin" />}>
      <Home
        user={user}
        products={products ?? []}
        subscription={subscription}
        initialTraderId={traderId}
      />
    </Suspense>
  );
}
