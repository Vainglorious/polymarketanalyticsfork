import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/Home/dialog';
import { Button } from '@/components/ui/Button/Button';
import { Tables } from '@/types_db';

type Price = Tables<'prices'>;
type Product = Tables<'products'>;

interface ProductWithPrices extends Product {
  prices: Price[];
}

interface PricingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ProductWithPrices;
  price: Price;
  priceString: string;
  billingInterval: string;
  handleStripeCheckout: (price: Price) => Promise<void>;
  priceIdLoading: string | undefined;
  subscription: boolean;
}

export function PricingDialog({
  open,
  onOpenChange,
  product,
  price,
  priceString,
  billingInterval,
  handleStripeCheckout,
  priceIdLoading,
  subscription
}: PricingDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
        </DialogHeader>
        <div className="mt-4">
          <p className="text-zinc-700">
            Get access to data for all Polymarket traders.
          </p>
          <p className="mt-4">
            <span className="text-3xl font-extrabold white">{priceString}</span>
            <span className="text-base font-medium text-zinc-900">
              /{billingInterval}
            </span>
          </p>
          <Button
            // variant="slim"
            type="button"
            // loading={priceIdLoading === price.id}
            onClick={() => handleStripeCheckout(price)}
            className="block w-full py-2 mt-4 text-sm font-semibold text-center text-white rounded-md border border-zinc-300 bg-blue-500"
          >
            {subscription ? 'Manage' : 'Subscribe'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
