import { Suspense } from 'react';
import Markets from '@/components/ui/Dashboard/Pages/Markets/Markets';
import { createClient } from '@/utils/supabase/server';
import {
  getProducts,
  getSubscription,
  getUser
} from '@/utils/supabase/queries';
import { Loader2 } from 'lucide-react';

export default async function MarketsPage() {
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
      />
    </Suspense>
  );
}
