'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { Tables } from '@/types_db';
import { MarketsDashboard } from './MarketsDashboard';
import { MarketDetail } from './MarketDetail';

type Price = Tables<'prices'>;
type Subscription = Tables<'subscriptions'>;
type Product = Tables<'products'>;
type ProductWithPrices = Product & { prices: Price[] };
interface PriceWithProduct extends Price {
  products: Product | null;
}
interface SubscriptionWithProduct extends Subscription {
  prices: PriceWithProduct | null;
}

interface MarketsProps {
  subscription: SubscriptionWithProduct | null;
  products: ProductWithPrices[];
  eventId?: string;
}

export function Markets({ subscription, products, eventId }: MarketsProps) {
  const searchParams = useSearchParams();
  const event = searchParams.get('event') || eventId;

  if (event) {
    return <MarketDetail eventId={event} />;
  }

  return <MarketsDashboard subscription={subscription} products={products} />;
}

export default Markets;
