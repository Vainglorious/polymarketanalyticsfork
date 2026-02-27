'use client';

import Link from 'next/link';
import { cn } from '@/utils/cn';

interface FavoriteLimitBannerProps {
  currentCount: number;
  maxCount: number;
  favoriteType: string;
}

export function FavoriteLimitBanner({
  currentCount,
  maxCount,
  favoriteType
}: FavoriteLimitBannerProps) {
  if (maxCount === -1) return null;

  const percentage = Math.min((currentCount / maxCount) * 100, 100);
  const isAtLimit = currentCount >= maxCount;

  if (currentCount < maxCount * 0.7) return null;

  return (
    <div
      className={cn(
        'rounded-lg border px-4 py-3',
        isAtLimit
          ? 'border-red-200 bg-red-50'
          : 'border-amber-200 bg-amber-50'
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <p
            className={cn(
              'text-sm font-medium',
              isAtLimit ? 'text-red-800' : 'text-amber-800'
            )}
          >
            {isAtLimit
              ? `${favoriteType} favorite limit reached`
              : `${currentCount}/${maxCount} ${favoriteType} favorites used`}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                isAtLimit ? 'bg-red-500' : 'bg-amber-500'
              )}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
        <Link
          href="/pricing"
          className={cn(
            'flex-shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
            isAtLimit
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-amber-600 text-white hover:bg-amber-700'
          )}
        >
          Upgrade
        </Link>
      </div>
    </div>
  );
}
