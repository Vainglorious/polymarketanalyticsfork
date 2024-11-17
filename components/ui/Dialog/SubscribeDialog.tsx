import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/Dialog/dialog';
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
          <DialogTitle className="text-black">{product.name}</DialogTitle>
        </DialogHeader>
        <div className="mt-4">
          <p className="text-zinc-700">
            Get access to data for all Polymarket traders and markets.
          </p>
          <p className="mt-4">
            <span className="text-3xl font-extrabold text-black">
              {priceString}
            </span>
            <span className="text-base font-medium text-black">
              /{billingInterval}
            </span>
          </p>
          <Button
            type="button"
            onClick={() => handleStripeCheckout(price)}
            className="block w-full py-2 mt-4 text-center text-white rounded-md border border-zinc-300 bg-green-500 hover:bg-blue-500"
          >
            {subscription ? 'Manage' : 'Subscribe'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
