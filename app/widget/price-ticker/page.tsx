'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check } from 'lucide-react';
import { PriceTickerWrapper } from '@/components/ui/Widget/PriceTickerWrapper';

export default function PriceTickerWidgetPage() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [transparentBg, setTransparentBg] = useState(false);
  const [showIcon, setShowIcon] = useState(true);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState('');

  // Set origin on client side only
  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  // Generate embed code
  const embedCode = `<script type="text/javascript" src="${origin}/widget/price-ticker.js"></script>
<div id="polymarket-price-ticker" 
  data-theme="${theme}" 
  data-transparent="${transparentBg}" 
  data-show-icon="${showIcon}">
</div>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Price Ticker Widget
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Display live Polymarket prices on your website with our customizable
            ticker widget
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Configuration Panel */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Configuration
              </h2>

              <div className="space-y-6">
                {/* Theme Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Theme
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setTheme('light')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        theme === 'light'
                          ? 'bg-gray-900 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Light mode
                    </button>
                    <button
                      onClick={() => setTheme('dark')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        theme === 'dark'
                          ? 'bg-gray-900 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Dark mode
                    </button>
                  </div>
                </div>

                {/* Transparent Background */}
                <div>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={transparentBg}
                      onChange={(e) => setTransparentBg(e.target.checked)}
                      className="h-4 w-4 text-gray-900 focus:ring-gray-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Transparent Background
                    </span>
                  </label>
                </div>

                {/* Show Icon */}
                <div>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={showIcon}
                      onChange={(e) => setShowIcon(e.target.checked)}
                      className="h-4 w-4 text-gray-900 focus:ring-gray-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Display Market Icons
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Preview Panel */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Widget Preview
              </h2>

              <div
                className={`rounded-lg overflow-hidden ${
                  !transparentBg
                    ? theme === 'dark'
                      ? 'bg-gray-900'
                      : 'bg-gray-50'
                    : ''
                }`}
              >
                <PriceTickerWrapper
                  theme={theme}
                  transparentBg={transparentBg}
                  showIcon={showIcon}
                />
              </div>
            </div>
          </div>

          {/* Embed Code Section */}
          <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Website Widget
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Copy and paste this code into your website where you want the
              ticker to appear. You can load multiple widgets on the same page,
              but only include the script once.
            </p>

            <div className="relative">
              {origin ? (
                <>
                  <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{embedCode}</code>
                  </pre>
                  <button
                    onClick={copyToClipboard}
                    className="absolute top-2 right-2 p-2 bg-gray-800 hover:bg-gray-700 rounded-md transition-colors"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-green-400" />
                    ) : (
                      <Copy className="h-4 w-4 text-gray-300" />
                    )}
                  </button>
                </>
              ) : (
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-700 rounded w-full mb-2"></div>
                    <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
