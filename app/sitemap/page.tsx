import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import Link from 'next/link';
import { MarketsListClient } from './MarketsListClient';

export const metadata: Metadata = {
  title: 'Sitemap | Polymarket Analytics',
  description:
    'Complete sitemap of Polymarket Analytics with links to all markets, tags, and creators.',
  alternates: {
    canonical: getURL('sitemap')
  }
};

// Define types
interface Market {
  event_id: string;
  event_title?: string;
  title?: string;
  tags?: string;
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
  categorizedMarkets: Record<string, Market[]>;
  recentMarkets: Market[];
}

// Define main navigation pages
const MAIN_PAGES = [
  { title: 'Home', path: '/' },
  { title: 'Markets', path: '/markets' },
  { title: 'Traders', path: '/traders' },
  { title: 'Creators', path: '/creators' },
  { title: 'Tags', path: '/tags' }
];

async function getSitemapData(): Promise<SitemapData> {
  try {
    // Get sitemap data from API
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL}/api/sitemap-data`,
      {
        next: { revalidate: 86400 } // Cache for 24 hours
      }
    );

    if (!res.ok) {
      throw new Error('Failed to fetch sitemap data');
    }

    const data = await res.json();

    // If we don't have categorized markets, try to get them from the dashboard API
    if (
      !data.categorizedMarkets ||
      Object.keys(data.categorizedMarkets).length === 0
    ) {
      try {
        const categorizedMarketsRes = await fetch(
          `${process.env.NEXT_PUBLIC_SITE_URL}/api/markets-dashboard`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ limit: 1000 }), // Get a large number of markets
            next: { revalidate: 86400 } // Cache for 24 hours
          }
        );

        if (categorizedMarketsRes.ok) {
          const dashboardData = await categorizedMarketsRes.json();
          data.categorizedMarkets = dashboardData.data || {};
        }
      } catch (error) {
        console.error('Error fetching categorized markets:', error);
      }
    }

    return data;
  } catch (error) {
    console.error('Error fetching sitemap data:', error);

    // Return empty data instead of fallback data
    return {
      markets: [],
      tags: [],
      creators: [],
      categorizedMarkets: {},
      recentMarkets: []
    };
  }
}

// Group markets by tag
function groupMarketsByTag(markets: Market[]): [string, Market[]][] {
  const groups: Record<string, Market[]> = {};

  markets.forEach((market) => {
    if (!market.tags) return;

    const tags =
      typeof market.tags === 'string'
        ? market.tags
            .split(';')
            .map((t: string) => t.trim())
            .filter((t: string) => t)
        : [];

    tags.forEach((tag: string) => {
      if (!groups[tag]) {
        groups[tag] = [];
      }
      groups[tag].push(market);
    });
  });

  return Object.entries(groups)
    .sort((a, b) => b[1].length - a[1].length) // Sort by number of markets
    .slice(0, 10); // Take top 10 categories
}

export default async function SitemapPage() {
  const sitemapData = await getSitemapData();
  const {
    markets = [],
    tags = [],
    creators = [],
    categorizedMarkets = {},
    recentMarkets = []
  } = sitemapData;

  // Group markets by tag for better organization
  const marketsByTag = groupMarketsByTag(
    Object.values(categorizedMarkets).flat()
  );

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-900">Sitemap</h1>

      <div className="prose max-w-none mb-8 text-gray-700">
        <p>
          This sitemap provides links to all sections of Polymarket Analytics,
          including markets, tags, and creators. Use this page to discover
          content or if you're having trouble finding something specific.
        </p>
      </div>

      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4 text-gray-700">Main Pages</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MAIN_PAGES.map((page) => (
            <li key={page.path}>
              <Link href={page.path} className="text-blue-600 hover:underline">
                {page.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Creators */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4 text-gray-700">Creators</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {creators.map((creator: Creator) => (
            <li key={creator.creator_name}>
              <Link
                href={`/creators/${encodeURIComponent(creator.creator_name)}`}
                className="text-blue-600 hover:underline"
              >
                {creator.creator_name}{' '}
                {creator.market_count && `(${creator.market_count})`}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Tags */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4 text-gray-700">Tags</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tags.map((tag: Tag) => (
            <li key={tag.tag_name}>
              <Link
                href={`/tags/${encodeURIComponent(tag.tag_name)}`}
                className="text-blue-600 hover:underline"
              >
                {tag.tag_name} {tag.count && `(${tag.count})`}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Markets */}
      <MarketsListClient markets={markets} title="Markets" />
    </div>
  );
}
