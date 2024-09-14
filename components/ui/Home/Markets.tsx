'use client';

import type { Tables } from '@/types_db';
import { getStripe } from '@/utils/stripe/client';
import { checkoutWithStripe } from '@/utils/stripe/server';
import { getErrorRedirect } from '@/utils/helpers';
import { User } from '@supabase/supabase-js';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Markets as DashboardMarkets } from '@/components/ui/Dashboard/Markets';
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
}

type BillingInterval = 'lifetime' | 'year' | 'month';

export default function Markets({ user, products, subscription }: Props) {
  const router = useRouter();
  const [billingInterval] = useState<BillingInterval>('month');
  const [priceIdLoading, setPriceIdLoading] = useState<string>();
  const currentPath = usePathname();
  const [openDialog, setOpenDialog] = useState<string | null>(null);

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
      currentPath
    );

    if (errorRedirect) {
      setPriceIdLoading(undefined);
      return router.push(errorRedirect);
    }

    if (!sessionId) {
      setPriceIdLoading(undefined);
      return router.push(
        getErrorRedirect(
          currentPath,
          'An unknown error occurred.',
          'Please try again later or contact a system administrator.'
        )
      );
    }

    const stripe = await getStripe();
    stripe?.redirectToCheckout({ sessionId });

    setPriceIdLoading(undefined);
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

      <DashboardMarkets
        subscription={subscription}
        products={products}
        handleStripeCheckout={handleStripeCheckout}
        priceIdLoading={priceIdLoading}
      />
    </div>
  );
}
