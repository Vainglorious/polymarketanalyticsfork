'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/lib/useWallet';
import { useSubscription } from '@/hooks/useSubscription';
import { PricingCard } from '@/components/subscription/PricingCard';
import { Loader2 } from 'lucide-react';

export default function PricingPage() {
  const router = useRouter();
  const { authenticated, login } = useWallet();
  const { tier, isLoading } = useSubscription();
  const [interval, setInterval] = useState<'month' | 'year'>('month');

  const handlePremiumCta = () => {
    if (!authenticated) {
      login();
      return;
    }
    router.push(`/subscribe/premium?interval=${interval}`);
  };

  const handleEliteCta = () => {
    if (!authenticated) {
      login();
      return;
    }
    router.push('/subscribe/elite');
  };

  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      {/* Header */}
      <div className="bg-off-black">
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h1 className="text-4xl font-bold text-white font-display">
            Choose Your Plan
          </h1>
          <p className="text-white/70 text-lg mt-3 max-w-2xl mx-auto">
            Unlock unlimited favorites and premium analytics features to
            supercharge your Polymarket insights.
          </p>
        </section>
      </div>

      <div className="bg-gray-50 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Billing toggle */}
          <div className="flex items-center justify-center mb-12">
            <div className="inline-flex rounded-full bg-gray-100 p-1">
              <button
                onClick={() => setInterval('month')}
                className={`rounded-full px-6 py-2 text-sm font-medium transition-all ${
                  interval === 'month'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setInterval('year')}
                className={`rounded-full px-6 py-2 text-sm font-medium transition-all ${
                  interval === 'year'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Yearly
                <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Save 37%
                </span>
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <PricingCard
                tier="free"
                title="Free"
                price="$0"
                priceSubtext="/forever"
                features={[
                  '7 favorite markets',
                  '7 favorite traders',
                  '7 favorite tags',
                  '7 favorite creators',
                  'Full market analytics',
                  'Trader leaderboards'
                ]}
                currentTier={tier}
                ctaLabel="Get Started"
                onCta={() => {
                  if (!authenticated) login();
                }}
              />

              <PricingCard
                tier="premium"
                title="Premium"
                price={interval === 'month' ? '$20' : '$150'}
                priceSubtext={interval === 'month' ? '/month' : '/year'}
                features={[
                  '1000+ favorites',
                  '1000+ saved views',
                  'Priority data refresh',
                  'Advanced portfolio tracking',
                  'All Free features included',
                  'New premium features coming'
                ]}
                currentTier={tier}
                highlighted
                ctaLabel="Subscribe"
                onCta={handlePremiumCta}
              />

              <PricingCard
                tier="elite"
                title="Elite"
                price="1 ETH"
                priceSubtext="/lifetime"
                features={[
                  'Everything in Premium',
                  'Lifetime access*',
                  'One-time payment',
                  'Pay with MetaMask',
                  'Early access to new features',
                  'Priority support'
                ]}
                currentTier={tier}
                ctaLabel="Pay with ETH"
                onCta={handleEliteCta}
              />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
