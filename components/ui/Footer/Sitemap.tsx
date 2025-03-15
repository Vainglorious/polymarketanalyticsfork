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

interface SitemapData {
  markets: Market[];
  tags: Tag[];
  creators: Creator[];
  recentMarkets?: Market[];
  categorizedMarkets?: Record<string, Market[]>;
}

// Define fallback data in case API fails
const FALLBACK_DATA: SitemapData = {
  markets: [
    { event_id: '11439', event_title: 'Super Bowl Champion 2025' },
    { event_id: '11440', event_title: 'US Presidential Election 2024' },
    { event_id: '11441', event_title: 'Bitcoin Price End of Year' },
    { event_id: '11442', event_title: 'NBA Champion 2025' },
    { event_id: '11443', event_title: 'Ethereum Price End of Year' }
  ],
  tags: [
    { tag_name: 'Politics' },
    { tag_name: 'Sports' },
    { tag_name: 'Crypto' },
    { tag_name: 'Economics' },
    { tag_name: 'Entertainment' }
  ],
  creators: [
    { creator_name: 'Polymarket' },
    { creator_name: 'PredictIt' },
    { creator_name: 'Kalshi' },
    { creator_name: 'Metaculus' },
    { creator_name: 'Manifold' }
  ]
};

export default function Sitemap() {
  const [sitemapData, setSitemapData] = useState<SitemapData>(FALLBACK_DATA);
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
        // Fallback data is already set as initial state
      } finally {
        setIsLoading(false);
      }
    };

    fetchSitemapData();
  }, []);

  if (isLoading) {
    // Show a minimal version while loading
    return (
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-white/80">
        <div>
          <h3 className="text-white font-semibold mb-2">Popular Markets</h3>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-2">Popular Tags</h3>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-2">Popular Creators</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-white/80">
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
    </div>
  );
}
