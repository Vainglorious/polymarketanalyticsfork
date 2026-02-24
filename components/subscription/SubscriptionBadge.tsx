'use client';

import { cn } from '@/utils/cn';
import { useSubscription } from '@/hooks/useSubscription';

export function SubscriptionBadge() {
  const { tier } = useSubscription();

  if (tier === 'free') return null;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
        tier === 'premium' && 'bg-blue-100 text-blue-800',
        tier === 'elite' && 'bg-amber-100 text-amber-800'
      )}
    >
      {tier === 'premium' ? 'PRO' : 'ELITE'}
    </span>
  );
}
