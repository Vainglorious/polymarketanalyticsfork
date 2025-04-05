'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

// Define types
interface Market {
  event_id: string;
  event_title: string;
}

interface Tag {
  tag_name: string;
  count?: number;
}

interface Creator {
  creator_name: string;
  market_count?: number;
}

interface Trader {
  trader_id: string;
  trader_name: string;
  active_positions?: number;
}

interface SitemapData {
  markets: Market[];
  tags: Tag[];
  creators: Creator[];
  traders: Trader[];
  recentMarkets?: Market[];
  categorizedMarkets?: Record<string, Market[]>;
}

export default function Sitemap() {
  const [sitemapData, setSitemapData] = useState<SitemapData>({
    markets: [],
    tags: [],
    creators: [],
    traders: []
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSitemapData = async () => {
      try {
        const res = await fetch('/api/sitemap-data');

        if (!res.ok) {
          throw new Error('Failed to fetch sitemap data');
        }

        const data = await res.json();

        // Validate that we have the expected data structure
        if (
          data.markets?.length &&
          data.tags?.length &&
          data.creators?.length
        ) {
          setSitemapData(data);
        }
      } catch (error) {
        console.error('Error fetching sitemap data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSitemapData();
  }, []);

  if (isLoading) {
    // Show a minimal version while loading
    return (
      <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-6 text-white/80">
        <div>
          <h3 className="text-white font-semibold mb-2">Popular Markets</h3>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-2">Popular Tags</h3>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-2">Popular Creators</h3>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-2">Popular Traders</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-white/80">
      <div>
        <h3 className="text-white font-semibold mb-2">Popular Markets</h3>
        <ul className="space-y-1">
          {sitemapData.markets.slice(0, 5).map((market) => (
            <li key={market.event_id} className="text-sm">
              <Link
                href={`/markets/${market.event_id}`}
                className="hover:text-white transition-colors"
              >
                {market.event_title}
              </Link>
            </li>
          ))}
          <li className="text-sm mt-2">
            <Link href="/markets" className="text-white hover:underline">
              View all markets →
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <h3 className="text-white font-semibold mb-2">Popular Tags</h3>
        <ul className="space-y-1">
          {sitemapData.tags.slice(0, 5).map((tag) => (
            <li key={tag.tag_name} className="text-sm">
              <Link
                href={`/tags/${encodeURIComponent(tag.tag_name)}`}
                className="hover:text-white transition-colors"
              >
                {tag.tag_name}
              </Link>
            </li>
          ))}
          <li className="text-sm mt-2">
            <Link href="/tags" className="text-white hover:underline">
              View all tags →
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <h3 className="text-white font-semibold mb-2">Popular Creators</h3>
        <ul className="space-y-1">
          {sitemapData.creators.slice(0, 5).map((creator) => (
            <li key={creator.creator_name} className="text-sm">
              <Link
                href={`/creators/${encodeURIComponent(creator.creator_name)}`}
                className="hover:text-white transition-colors"
              >
                {creator.creator_name}
              </Link>
            </li>
          ))}
          <li className="text-sm mt-2">
            <Link href="/creators" className="text-white hover:underline">
              View all creators →
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <h3 className="text-white font-semibold mb-2">Popular Traders</h3>
        <ul className="space-y-1">
          {sitemapData.traders?.slice(0, 5).map((trader) => (
            <li key={trader.trader_id} className="text-sm">
              <Link
                href={`/traders/${encodeURIComponent(trader.trader_id)}`}
                className="hover:text-white transition-colors"
              >
                {trader.trader_name}
              </Link>
            </li>
          )) || (
            <li className="text-sm">
              <span>Loading traders...</span>
            </li>
          )}
          <li className="text-sm mt-2">
            <Link href="/traders" className="text-white hover:underline">
              View all traders →
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
