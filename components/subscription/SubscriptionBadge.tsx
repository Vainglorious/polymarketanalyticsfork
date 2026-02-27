'use client';

import { cn } from '@/utils/cn';
import { useSubscription } from '@/hooks/useSubscription';

const BADGE_CONFIG: Record<string, { label: string; className: string }> = {
  og: { label: 'OG', className: 'bg-amber-100 text-amber-800' },
  legacy: { label: 'LEGACY', className: 'bg-purple-100 text-purple-800' },
  core: { label: 'CORE', className: 'bg-blue-100 text-blue-800' },
  premium: { label: 'PRO', className: 'bg-blue-100 text-blue-800' },
  elite: { label: 'ELITE', className: 'bg-amber-100 text-amber-800' }
};

export function SubscriptionBadge() {
  const { tier } = useSubscription();

  const config = BADGE_CONFIG[tier];
  if (!config) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
        config.className
      )}
    >
      {config.label}
    </span>
  );
}
