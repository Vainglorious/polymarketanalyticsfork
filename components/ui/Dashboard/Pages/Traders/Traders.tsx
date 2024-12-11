'use client';

import type { Tables } from '@/types_db';
import { User } from '@supabase/supabase-js';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import TradersDashboard from '@/components/ui/Dashboard/Pages/Traders/TradersDashboard';

type Subscription = Tables<'subscriptions'>;
type Product = Tables<'products'>;
type Price = Tables<'prices'>;
interface ProductWithPrices extends Product {
  prices: Price[];
}
interface PriceWithProduct extends Price {
  products: Product;
}
interface SubscriptionWithProduct extends Subscription {
  prices: PriceWithProduct | null;
}

interface Props {
  user: User | null | undefined;
  products: ProductWithPrices[];
  subscription: SubscriptionWithProduct | null;
  initialTraderId?: string;
}

const DEFAULT_TRADER_ID = '0x7c3db723f1d4d8cb9c550095203b686cb11e5c6b';

export default function Traders({
  user,
  products,
  subscription,
  initialTraderId
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [currentTraderId, setCurrentTraderId] = useState<string>(
    () => initialTraderId || searchParams.get('trader') || DEFAULT_TRADER_ID
  );

  const [priceIdLoading, setPriceIdLoading] = useState<string>();

  const handleTraderSelect = (traderName: string, selectedTraderId: string) => {
    setCurrentTraderId(selectedTraderId);
    const newSearchParams = new URLSearchParams(searchParams.toString());

    if (selectedTraderId !== DEFAULT_TRADER_ID) {
      newSearchParams.set('trader', selectedTraderId);
    } else {
      newSearchParams.delete('trader');
    }

    const newPathname = `${pathname}?${newSearchParams.toString()}`;
    router.push(newPathname, { scroll: false });
  };

  const handleStripeCheckout = async (price: Price) => {
    setPriceIdLoading(price.id);
    // Implement your Stripe checkout logic here
    setPriceIdLoading(undefined);
  };

  return (
    <TradersDashboard
      subscription={subscription}
      products={products}
      traderId={currentTraderId}
      onTraderSelect={handleTraderSelect}
      isHomePage={pathname === '/'}
      handleStripeCheckout={handleStripeCheckout}
      priceIdLoading={priceIdLoading}
    />
  );
}
