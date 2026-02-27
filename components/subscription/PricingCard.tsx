'use client';

import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/Button/Button';
import { Check, Loader2 } from 'lucide-react';

interface PricingCardProps {
  tier: 'free' | 'premium' | 'elite';
  title: string;
  price: string;
  priceSubtext?: string;
  subtitle?: string;
  features: string[];
  currentTier?: string;
  highlighted?: boolean;
  ctaLabel: string;
  onCta: () => void;
  disabled?: boolean;
  isPending?: boolean;
}

export function PricingCard({
  tier,
  title,
  price,
  priceSubtext,
  subtitle,
  features,
  currentTier,
  highlighted = false,
  ctaLabel,
  onCta,
  disabled = false,
  isPending = false
}: PricingCardProps) {
  const isCurrent = currentTier === tier;

  return (
    <div
      className={cn(
        'relative flex flex-col rounded-2xl border bg-white p-8 shadow-sm transition-shadow hover:shadow-md',
        highlighted && 'border-off-black shadow-lg ring-2 ring-off-black',
        !highlighted && 'border-gray-200',
        disabled && !isCurrent && 'opacity-50 grayscale pointer-events-none'
      )}
    >
      {highlighted && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="rounded-full bg-off-black px-4 py-1 text-xs font-semibold text-white">
            Most Popular
          </span>
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-4xl font-bold tracking-tight text-gray-900">
            {price}
          </span>
          {priceSubtext && (
            <span className="text-sm text-gray-500">{priceSubtext}</span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1.5 text-xs text-gray-500">{subtitle}</p>
        )}
      </div>

      <ul className="mb-8 flex-1 space-y-3">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-3">
            <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
            <span className="text-sm text-gray-600">{feature}</span>
          </li>
        ))}
      </ul>

      <Button
        onClick={onCta}
        disabled={disabled || isCurrent || isPending}
        variant={highlighted ? 'default' : 'outline'}
        className={cn(
          'w-full rounded-xl py-5 text-sm font-semibold',
          highlighted && 'bg-off-black hover:bg-off-black/90',
          (isCurrent || isPending) && 'cursor-default opacity-60'
        )}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isCurrent ? (
          'Current Plan'
        ) : (
          ctaLabel
        )}
      </Button>
    </div>
  );
}
