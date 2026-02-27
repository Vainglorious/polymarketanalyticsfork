'use client';

import Link from 'next/link';
import { Mail } from 'lucide-react';

export default function Footer() {
  const dataLinks = [
    { href: '/traders', label: 'Traders' },
    { href: '/markets', label: 'Markets' },
    { href: '/creators', label: 'Creators', icon: '/twitter.svg' },
    { href: '/tags', label: 'Tags' },
    { href: '/activity', label: 'Activity' }
  ];

  const resourceLinks = [

    { href: '/pricing', label: 'Pricing' },
    { href: '/research', label: 'Research' },
    { href: '/widget/price-ticker', label: 'Ticker Widget' },
    { href: '/portfolio', label: 'Portfolio Tracker' },
    { href: '/polymarket-vs-kalshi', label: 'Polymarket vs Kalshi' }
  ];

  const companyLinks = [
    { href: '/privacy', label: 'Privacy Policy' },
    { href: 'mailto:adil@polymarketanalytics.com', label: 'Contact Us' }
  ];

  return (
    <footer className="bg-off-black text-white/70 py-8 px-6">
      <div className="max-w-7xl mx-auto px-0 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Column 1: Site Name, Description, Social */}
        <div className="mb-6 md:mb-0">
          <h2 className="text-white text-lg font-semibold mb-2">
            Polymarket Analytics
          </h2>
          <p className="text-sm mb-4">
            Actionable insights for prediction markets.
          </p>
          <div className="flex space-x-4">
            <a
              href="https://x.com/poly_data"
              aria-label="Polymarket Analytics Twitter"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="/twitter.svg"
                alt="Twitter Logo"
                className="inline-block h-6 rounded-full p-1 hover:bg-white/20 transition-colors invert filter"
              />
            </a>
            {/* Add other social links here if needed */}
          </div>
        </div>

        {/* Link Columns Wrapper */}
        <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-3 gap-8">
          {/* Data Links */}
          <div>
            <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">
              Polymarket Data
            </h3>
            <ul className="space-y-1">
              {dataLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-white transition-colors duration-200 text-sm flex items-center gap-2"
                  >
                    {link.icon && (
                      <img
                        src={link.icon}
                        alt=""
                        className="inline-block h-3 w-3 invert filter mr-0"
                      />
                    )}
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">
              Resources
            </h3>
            <ul className="space-y-1">
              {resourceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-white transition-colors duration-200 text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">
              Company
            </h3>
            <ul className="space-y-1">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-white transition-colors duration-200 text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-0 sm:px-6 mt-8 pt-8 border-t border-white/10 text-center text-sm flex flex-col md:flex-row justify-between items-center">
        <span>
          &copy; {new Date().getFullYear()} Polymarket Analytics. All rights
          reserved.
        </span>
        {/*        <a
          href="mailto:max@polymarketanalytics.com"
          className="mt-2 md:mt-0 hover:text-white transition-colors duration-200 flex items-center"
        >
          <Mail className="inline-block h-5 w-5 mr-2 opacity-70" />
          max@polymarketanalytics.com
        </a>
        {/* Twitter link moved to the top-left column */}
      </div>
    </footer>
  );
}
