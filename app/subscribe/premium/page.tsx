'use client';

import { useCallback, Suspense } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout
} from '@stripe/react-stripe-js';
import { useWallet } from '@/lib/useWallet';
import { useSearchParams, redirect } from 'next/navigation';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

function CheckoutContent() {
  const { authenticated, ready } = useWallet();
  const searchParams = useSearchParams();
  const interval = searchParams.get('interval') || 'month';

  const fetchClientSecret = useCallback(async () => {
    const priceId =
      interval === 'year'
        ? process.env.NEXT_PUBLIC_STRIPE_PREMIUM_YEARLY_PRICE_ID
        : process.env.NEXT_PUBLIC_STRIPE_PREMIUM_MONTHLY_PRICE_ID;

    const res = await fetch('/api/stripe/create-checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceId })
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to create checkout');
    }

    const data = await res.json();
    return data.clientSecret;
  }, [interval]);

  if (!ready) {
    return (
      <div className="flex justify-center items-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!authenticated) {
    redirect('/pricing');
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <Link
          href="/pricing"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to pricing
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Subscribe to Premium
          </h1>
          <p className="text-gray-500 mt-1">
            {interval === 'year' ? '$150/year' : '$20/month'} — Unlimited
            favorites and premium features
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
          <EmbeddedCheckoutProvider
            stripe={stripePromise}
            options={{ fetchClientSecret }}
          >
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </div>
      </div>
    </main>
  );
}

export default function PremiumCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
