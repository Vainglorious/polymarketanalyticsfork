'use client';

import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/Button/Button';
import { Loader2, Crown, Zap, Shield, Star, Gem, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/utils/cn';
import { ELITE_TELEGRAM_LINK } from '@/lib/contracts/seadrop';

export function ManageSubscription() {
  const {
    subscription,
    isLoading,
    tier,
    cancelSubscription,
    reactivateSubscription,
    isCanceling
  } = useSubscription();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  const tierIcon = {
    og: <Star className="h-5 w-5 text-amber-500" />,
    legacy: <Gem className="h-5 w-5 text-purple-500" />,
    core: <Shield className="h-5 w-5 text-blue-500" />,
    premium: <Zap className="h-5 w-5 text-blue-500" />,
    elite: <Crown className="h-5 w-5 text-amber-500" />,
    free: null
  }[tier] ?? null;

  const tierLabel = {
    og: 'OG',
    legacy: 'Legacy',
    core: 'Core',
    premium: 'Premium',
    elite: 'Elite',
    free: 'Free'
  }[tier] ?? tier.charAt(0).toUpperCase() + tier.slice(1);

  const isDateTier = ['og', 'legacy', 'core'].includes(tier);

  return (
    <div className="w-2/3 rounded-xl border border-gray-200 bg-white p-6">
      <div className="flex items-center gap-3 mb-4">
        {tierIcon}
        <h3 className="text-lg font-semibold text-gray-900">Subscription</h3>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Plan</span>
          <span
            className={cn(
              'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
              tier === 'free' && 'bg-gray-100 text-gray-700',
              tier === 'og' && 'bg-amber-100 text-amber-800',
              tier === 'legacy' && 'bg-purple-100 text-purple-800',
              tier === 'core' && 'bg-blue-100 text-blue-800',
              tier === 'premium' && 'bg-blue-100 text-blue-800',
              tier === 'elite' && 'bg-amber-100 text-amber-800'
            )}
          >
            {tierLabel}
          </span>
        </div>

        {subscription?.billingInterval && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Billing</span>
            <span className="text-sm text-gray-900">
              {subscription.billingInterval === 'lifetime'
                ? 'Lifetime'
                : subscription.billingInterval === 'year'
                  ? 'Yearly'
                  : 'Monthly'}
            </span>
          </div>
        )}

        {subscription?.currentPeriodEnd && tier === 'premium' && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              {subscription.cancelAtPeriodEnd ? 'Access until' : 'Next renewal'}
            </span>
            <span className="text-sm text-gray-900">
              {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
            </span>
          </div>
        )}

        {subscription?.cancelAtPeriodEnd && tier === 'premium' && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
            <p className="text-xs text-amber-800">
              Your subscription is set to cancel at the end of the billing
              period. You&apos;ll retain access until then.
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        {tier === 'free' && (
          <Link href="/pricing" className="flex-1">
            <Button className="w-full rounded-xl bg-off-black hover:bg-off-black/90">
              Upgrade Plan
            </Button>
          </Link>
        )}

        {tier === 'premium' && !subscription?.cancelAtPeriodEnd && (
          <Button
            variant="outline"
            onClick={cancelSubscription}
            disabled={isCanceling}
            className="flex-1 rounded-xl"
          >
            {isCanceling ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Cancel Subscription'
            )}
          </Button>
        )}

        {tier === 'premium' && subscription?.cancelAtPeriodEnd && (
          <Button
            onClick={reactivateSubscription}
            disabled={isCanceling}
            className="flex-1 rounded-xl bg-off-black hover:bg-off-black/90"
          >
            {isCanceling ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Reactivate Subscription'
            )}
          </Button>
        )}

        {isDateTier && (
          <div className="flex-1">
            <p className="text-sm text-gray-500">
              Lifetime access — assigned based on signup date.
            </p>
          </div>
        )}

        {tier === 'elite' && (
          <div className="flex-1 space-y-3">
            <p className="text-sm text-gray-500">
              Lifetime access — no action needed.
            </p>
            {ELITE_TELEGRAM_LINK && (
              <a
                href={ELITE_TELEGRAM_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#229ED9] px-4 py-2 text-sm font-medium text-white hover:bg-[#1e8ec4] transition-colors"
              >
                Join Private Telegram
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
