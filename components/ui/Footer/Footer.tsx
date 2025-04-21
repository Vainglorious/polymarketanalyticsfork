'use client';

import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();

  return (
    <footer className="mx-auto max-w-[1920px] px-6 bg-[#1652f0]">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between py-6 text-white/70 border-t border-white/10">
          <div className="flex items-center text-sm">
            <span>
              &copy; {new Date().getFullYear()} Polymarket Analytics. All rights
              reserved.
            </span>
          </div>
          <div className="flex items-center">
            <a
              href="https://x.com/poly_data"
              aria-label="Primo Data Link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="/twitter.svg"
                alt="Twitter Logo"
                className="inline-block h-6 ml-4 rounded-full p-1 hover:bg-white/20 transition-colors invert"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
