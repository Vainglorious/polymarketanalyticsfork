import { Metadata } from 'next';
import { getURL } from '@/utils/helpers';
import Link from 'next/link';
import {
  MarketsListClient,
  TagsListClient,
  CreatorsListClient,
  TradersListClient
} from './client-components';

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
  categorizedMarkets: Record<string, Market[]>;
  recentMarkets: Market[];
}

// Define main navigation pages
const MAIN_PAGES = [
  { title: 'Home', path: '/' },
  { title: 'Markets', path: '/markets' },
  { title: 'Traders', path: '/traders' },
  { title: 'Creators', path: '/creators' },
  { title: 'Tags', path: '/tags' },
  { title: 'Terminal', path: '/terminal' }
];

export const metadata: Metadata = {
  title: 'Sitemap | Polymarket Analytics',
  description:
    'Complete sitemap of Polymarket Analytics with links to all markets, tags, and creators.',
  alternates: {
    canonical: getURL('sitemap')
  }
};

// Disable caching for this page
export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getSitemapData(): Promise<SitemapData> {
  try {
    // Get sitemap data from API
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL}/api/sitemap-data`,
      {
        cache: 'no-store'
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
            body: JSON.stringify({}),
            cache: 'no-store'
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
      traders: [],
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
    traders = [],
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

      {/* 
        Server-rendered links section (hidden visually but accessible to crawlers)
        This section ensures all links are in the HTML even without JavaScript execution
        which helps search engines and tools like Ahrefs discover all pages on the site.
        The sr-only class hides this content visually but keeps it accessible to screen readers and crawlers.
      */}
      <div className="sr-only">
        <h2>All Markets (For Search Engines)</h2>
        <div className="all-markets-links">
          {markets.map((market) => (
            <Link
              key={`server-${market.event_id}`}
              href={`/markets/${encodeURIComponent(market.event_id)}`}
              className="block mb-1"
            >
              {market.event_title ||
                market.title ||
                `Market ${market.event_id}`}
            </Link>
          ))}
        </div>

        <h2 className="mt-6">All Tags (For Search Engines)</h2>
        <div className="all-tags-links">
          {tags.map((tag) => (
            <Link
              key={`server-tag-${tag.tag_name}`}
              href={`/tags/${encodeURIComponent(tag.tag_name)}`}
              className="block mb-1"
            >
              {tag.tag_name} {tag.count && `(${tag.count})`}
            </Link>
          ))}
        </div>

        <h2 className="mt-6">All Creators (For Search Engines)</h2>
        <div className="all-creators-links">
          {creators.map((creator) => (
            <Link
              key={`server-creator-${creator.creator_name}`}
              href={`/creators/${encodeURIComponent(creator.creator_name)}`}
              className="block mb-1"
            >
              {creator.creator_name}{' '}
              {creator.market_count && `(${creator.market_count})`}
            </Link>
          ))}
        </div>

        <h2 className="mt-6">All Traders (For Search Engines)</h2>
        <div className="all-traders-links">
          {traders.map((trader) => (
            <Link
              key={`server-trader-${trader.trader_id}`}
              href={`/traders/${encodeURIComponent(trader.trader_id)}`}
              className="block mb-1"
            >
              {trader.trader_name}
            </Link>
          ))}
        </div>
      </div>

      {/* Client-side lists with pagination */}
      <CreatorsListClient creators={creators} title="Creators" />
      <TagsListClient tags={tags} title="Tags" />
      <MarketsListClient markets={markets} title="Markets" />
      <TradersListClient traders={traders} title="Traders" />
    </div>
  );
}
