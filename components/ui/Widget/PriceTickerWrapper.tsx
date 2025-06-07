'use client';

import dynamic from 'next/dynamic';

// Import PriceTicker only on client side to avoid hydration issues
const PriceTicker = dynamic(
  () => import('./PriceTicker').then((mod) => mod.PriceTicker),
  {
    ssr: false,
    loading: () => (
      <div className="h-16 flex items-center justify-center bg-white border-y border-gray-200">
        <div className="text-gray-600">Loading ticker...</div>
      </div>
    )
  }
);

interface PriceTickerWrapperProps {
  theme?: 'light' | 'dark';
  transparentBg?: boolean;
  showIcon?: boolean;
}

export function PriceTickerWrapper(props: PriceTickerWrapperProps) {
  return <PriceTicker {...props} />;
}
