'use client';

import { X } from 'lucide-react';
import { useAd } from '@/lib/ads/use-ad';

export function AdPopup() {
  const { ad, isVisible, dismiss, handleCtaClick } = useAd('volatile', 'Modal');

  if (!isVisible || !ad || !ad.logoUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={dismiss}
    >
      <div
        className="relative w-full max-w-md mx-4 rounded-2xl p-6 shadow-2xl"
        style={{ backgroundColor: '#191919' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={dismiss}
          className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
          aria-label="Dismiss ad"
        >
          <X className="h-5 w-5" />
        </button>

        <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
          Sponsored
        </span>

        <div className="mt-3 flex items-center gap-3">
          <img
            src={ad.logoUrl}
            alt={ad.name}
            className="h-10 w-10 rounded-lg"
          />
          <h2
            className="text-2xl font-bold"
            style={{ color: ad.brandColor }}
          >
            {ad.name}
          </h2>
        </div>

        <p className="mt-1 text-sm font-medium text-white/80">{ad.tagline}</p>

        <p className="mt-3 text-sm text-white/60 leading-relaxed">
          {ad.description}
        </p>

        <ul className="mt-4 space-y-2">
          {ad.bulletPoints.map((point) => (
            <li
              key={point}
              className="flex items-start gap-2 text-sm text-white/70"
            >
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: ad.brandColor }}
              />
              {point}
            </li>
          ))}
        </ul>

        <a
          href={ad.ctaUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleCtaClick}
          className="mt-6 block w-full text-center text-sm font-semibold text-white py-3 rounded-xl transition-opacity hover:opacity-90"
          style={{ backgroundColor: ad.brandColor }}
        >
          {ad.ctaText}
        </a>
      </div>
    </div>
  );
}
