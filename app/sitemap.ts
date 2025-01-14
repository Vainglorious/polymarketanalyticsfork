import { MetadataRoute } from 'next';
import { getURL } from '@/utils/helpers';
import { createClient } from '@clickhouse/client';

interface Market {
  event_id: string;
  timestamp: string;
}

async function getAllMarkets(): Promise<Market[]> {
  // During build time, use direct database connection
  if (process.env.CLICKHOUSE_URL) {
    try {
      const client = createClient({
        url: process.env.CLICKHOUSE_URL,
        username: process.env.CLICKHOUSE_USER,
        password: process.env.CLICKHOUSE_PASSWORD,
        database: process.env.CLICKHOUSE_DB
      });

      const sqlQuery = `
          SELECT 
            event_id,
            created_at as timestamp
          FROM polymarket_events
          order by volume desc
      `;

      const result = await client.query({
        query: sqlQuery,
        format: 'JSONEachRow'
      });

      return result.json();
    } catch (error) {
      console.error('Error querying database:', error);
      return [];
    }
  }

  console.warn(
    'CLICKHOUSE_URL not available, sitemap will be generated with minimal data'
  );
  return [];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const markets = await getAllMarkets();

  // Base URLs that are always included
  const routes = [
    {
      url: getURL(),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1
    },
    {
      url: getURL('privacy'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3
    },
    {
      url: getURL('tools'),
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8
    }
  ] as MetadataRoute.Sitemap;

  // Add market URLs
  const marketRoutes = markets.map((market) => ({
    url: getURL(`markets/${market.event_id}`),
    lastModified: new Date(market.timestamp),
    changeFrequency: 'weekly' as const,
    priority: 0.9
  }));

  return [...routes, ...marketRoutes];
}
