'use client';

import type { Tables } from '@/types_db';
import { getStripe } from '@/utils/stripe/client';
import { checkoutWithStripe } from '@/utils/stripe/server';
import { getErrorRedirect } from '@/utils/helpers';
import { User } from '@supabase/supabase-js';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import Dashboard from '@/components/ui/Dashboard/Dashboard';
import { PricingDialog } from '@/components/ui/Home/SubscribeDialog';

type Subscription = Tables<'subscriptions'>;
type Product = Tables<'products'>;
type Price = Tables<'prices'>;
interface ProductWithPrices extends Product {
  prices: Price[];
}
interface PriceWithProduct extends Price {
  products: Product | null;
}
interface SubscriptionWithProduct extends Subscription {
  prices: PriceWithProduct | null;
}

interface Props {
  user: User | null | undefined;
  products: ProductWithPrices[];
  subscription: SubscriptionWithProduct | null;
  traderId?: string;
}

const DEFAULT_TRADER_ID = '0x9d84ce0306f8551e02efef1680475fc0f1dc1344'; // JustKen's ID

type BillingInterval = 'lifetime' | 'year' | 'month';

export default function Pricing({
  user,
  products,
  subscription,
  traderId: initialTraderId
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [billingInterval] = useState<BillingInterval>('month');
  const [priceIdLoading, setPriceIdLoading] = useState<string>();
  const [openDialog, setOpenDialog] = useState<string | null>(null);
  const [currentTraderId, setCurrentTraderId] = useState(
    initialTraderId || DEFAULT_TRADER_ID
  );

  useEffect(() => {
    // Open the dialog for the first product when the component mounts
    if (products.length > 0 && !subscription) {
      setOpenDialog(products[0].id);
    }
  }, [products, subscription]);

  const handleStripeCheckout = async (price: Price) => {
    setPriceIdLoading(price.id);

    if (!user) {
      setPriceIdLoading(undefined);
      return router.push('/signin/signup');
    }

    const { errorRedirect, sessionId } = await checkoutWithStripe(
      price,
      pathname
    );

    if (errorRedirect) {
      setPriceIdLoading(undefined);
      return router.push(errorRedirect);
    }

    if (!sessionId) {
      setPriceIdLoading(undefined);
      return router.push(
        getErrorRedirect(
          pathname,
          'An unknown error occurred.',
          'Please try again later or contact a system administrator.'
        )
      );
    }

    const stripe = await getStripe();
    stripe?.redirectToCheckout({ sessionId });

    setPriceIdLoading(undefined);
  };

  const handleTraderSelect = (traderName: string, selectedTraderId: string) => {
    setCurrentTraderId(selectedTraderId);
    router.push(`/trader/${selectedTraderId}`);
  };

  return (
    <div>
      {/* {products.map((product) => {
        const price = product?.prices?.find(
          (price) => price.interval === billingInterval
        );
        if (!price) return null;
        const priceString = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: price.currency!,
          minimumFractionDigits: 0
        }).format((price?.unit_amount || 0) / 100);
        return (
          <div key={product.id}>
            <PricingDialog
              open={openDialog === product.id}
              onOpenChange={(open) => setOpenDialog(open ? product.id : null)}
              product={product}
              price={price}
              priceString={priceString}
              billingInterval={billingInterval}
              handleStripeCheckout={handleStripeCheckout}
              priceIdLoading={priceIdLoading}
              subscription={!!subscription}
            />
          </div>
        );
      })} */}

      <Dashboard
        subscription={subscription}
        products={products}
        handleStripeCheckout={handleStripeCheckout}
        priceIdLoading={priceIdLoading}
        traderId={currentTraderId}
        onTraderSelect={handleTraderSelect}
        isHomePage={pathname === '/'}
      />
    </div>
  );
}
