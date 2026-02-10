'use client';

import { X } from 'lucide-react';
import { useAd } from '@/lib/ads/use-ad';

export function AdBanner() {
  const { ad, isVisible, dismiss, handleCtaClick } = useAd('volatile', 'Banner');

  return (
    <>
      {isVisible && ad && ad.logoUrl && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                Sponsored
              </span>
              <img
                src={ad.logoUrl}
                alt={ad.name}
                className="shrink-0 h-8 w-8 rounded"
              />
              <span className="shrink-0 text-sm font-bold text-gray-900">
                {ad.name}
              </span>
              <span className="hidden md:inline text-sm text-gray-500 truncate">
                {ad.tagline}
              </span>
              <span className="hidden lg:inline text-sm text-gray-400 truncate">
                &mdash; {ad.description}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href={ad.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCtaClick}
                className="text-sm font-semibold px-4 py-1.5 rounded-lg text-white transition-colors"
                style={{ backgroundColor: ad.brandColor }}
              >
                {ad.ctaText}
              </a>
              <button
                onClick={dismiss}
                className="text-gray-300 hover:text-gray-600 transition-colors"
                aria-label="Dismiss ad"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Spacer always rendered to prevent layout shift */}
      <div className={isVisible && ad ? 'h-12' : ''} />
    </>
  );
}
