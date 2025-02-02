import React from 'react';

export function Citations() {
  return (
    <div className="flex-grow bg-gray-50 border-y border-white">
      <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
        <div className="px-4 py-4 sm:px-0">
          {/* Updated mobile layout with tighter spacing and no text wrap */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-6">
            <div className="w-full sm:w-auto">
              <div className="flex items-center gap-4 whitespace-nowrap">
                <span className="text-gray-500 text-sm font-medium">
                  Cited by:
                </span>
                <div className="flex items-center gap-4">
                  <a
                    href="https://www.wsj.com/finance/trump-odds-polymarket-election-betting-whale-3d94bed3"
                    className="hover:opacity-80 transition-opacity"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="/WSJ_Logo.svg"
                      className="h-5 w-auto"
                      alt="Wall Street Journal"
                    />
                  </a>
                  <a
                    href="https://www.coindesk.com/markets/2024/11/06/polymarket-resolves-presidential-election-contract/"
                    className="hover:opacity-80 transition-opacity"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="/coindesk.png"
                      className="h-6 w-auto"
                      alt="CoinDesk"
                    />
                  </a>
                </div>
              </div>
            </div>

            <div className="w-full sm:w-auto mt-2 sm:mt-0">
              <div className="flex items-center gap-4 whitespace-nowrap">
                <span className="text-gray-500 text-sm font-medium">
                  Powered by:
                </span>
                <a
                  href="https://goldsky.com"
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="https://goldsky.com/images/favicon.svg"
                    className="h-7 w-7"
                    alt="Goldsky"
                  />
                  <span className="text-gray-500 text-lg font-medium">
                    GOLDSKY
                  </span>
                </a>
              </div>
            </div>

            {/* <div className="w-full sm:w-auto mt-2 sm:mt-0">
              <div className="flex items-center gap-4 whitespace-nowrap">
                <span className="text-gray-500 text-sm font-medium">
                  Supported by:
                </span>
                <a
                  href="https://polymarket.com"
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src="poly.png" className="h-10" alt="Polymarket" />
                </a>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
}
