import { MetadataRoute } from 'next';
import { getURL } from '@/utils/helpers';
import { clickhouseClient } from '@/lib/clickhouse';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const MARKETS_PER_SITEMAP = 10000;

interface Market {
  event_id: string;
  timestamp: string;
}

interface Creator {
  creator_name: string;
  timestamp: string;
}

interface Tag {
  tag_name: string;
  timestamp: string;
}

interface Post {
  slug: string;
  date: string;
}

async function getMarketCount(): Promise<number> {
  if (process.env.CLICKHOUSE_URL) {
    try {
      const sqlQuery = `SELECT count() as count FROM polymarket_events`;
      const result = await clickhouseClient.query({
        query: sqlQuery,
        format: 'JSONEachRow'
      });
      const data: { count: string }[] = await result.json();
      return data.length > 0 ? parseInt(data[0].count, 10) : 0;
    } catch (error) {
      console.error('Error getting market count:', error);
      return 0;
    }
  }
  return 0;
}

async function getMarketsPaginated(
  offset: number,
  limit: number
): Promise<Market[]> {
  if (process.env.CLICKHOUSE_URL) {
    try {
      const sqlQuery = `
        SELECT
          event_id,
          insert_time as timestamp
        FROM polymarket_events
        ORDER BY volume DESC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const result = await clickhouseClient.query({
        query: sqlQuery,
        format: 'JSONEachRow'
      });

      return result.json();
    } catch (error) {
      console.error('Error querying markets:', error);
      return [];
    }
  }
  return [];
}

async function getAllCreators(): Promise<Creator[]> {
  if (process.env.CLICKHOUSE_URL) {
    try {
      const sqlQuery = `
        SELECT
          creator_name,
          max(insert_time) as timestamp
        FROM polymarket_events
        GROUP BY 1
        ORDER BY 1 ASC
      `;

      const result = await clickhouseClient.query({
        query: sqlQuery,
        format: 'JSONEachRow'
      });

      return result.json();
    } catch (error) {
      console.error('Error querying creators:', error);
      return [];
    }
  }
  return [];
}

async function getAllTags(): Promise<Tag[]> {
  if (process.env.CLICKHOUSE_URL) {
    try {
      const sqlQuery = `
        WITH split_tags AS (
          SELECT
            splitByChar(';', tags) as tag_array,
            insert_time
          FROM polymarket_events
          WHERE tags != ''
        ),
        unnested_tags AS (
          SELECT
            trim(tag) as tag_name,
            insert_time as timestamp
          FROM split_tags
          ARRAY JOIN tag_array as tag
          WHERE tag != ''
        )
        SELECT
          tag_name,
          max(timestamp) as timestamp
        FROM unnested_tags
        GROUP BY tag_name
        ORDER BY tag_name ASC
      `;

      const result = await clickhouseClient.query({
        query: sqlQuery,
        format: 'JSONEachRow'
      });

      return result.json();
    } catch (error) {
      console.error('Error querying tags:', error);
      return [];
    }
  }
  return [];
}

function getResearchPosts(): Post[] {
  const postsDirectory = path.join(process.cwd(), 'app/research/posts');

  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  const files = fs.readdirSync(postsDirectory);

  const posts = files.map((filename) => {
    const filePath = path.join(postsDirectory, filename);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data } = matter(fileContents);

    return {
      slug: filename.replace(/\.mdx$/, ''),
      date: data.date
    } as Post;
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return posts.filter((post) => {
    const postDate = new Date(post.date);
    postDate.setHours(0, 0, 0, 0);
    return postDate <= today;
  });
}

// Sitemap IDs:
// 0 = static routes + research posts
// 1-N = markets (paginated)
// N+1 = creators
// N+2 = tags

export async function generateSitemaps() {
  const marketCount = await getMarketCount();
  const marketSitemapCount = Math.ceil(marketCount / MARKETS_PER_SITEMAP);

  const sitemaps = [
    { id: 0 } // static + research
  ];

  // Add market sitemaps (ids 1 to marketSitemapCount)
  for (let i = 1; i <= marketSitemapCount; i++) {
    sitemaps.push({ id: i });
  }

  // Add creators sitemap
  sitemaps.push({ id: marketSitemapCount + 1 });

  // Add tags sitemap
  sitemaps.push({ id: marketSitemapCount + 2 });

  return sitemaps;
}

export default async function sitemap({
  id
}: {
  id: number;
}): Promise<MetadataRoute.Sitemap> {
  const marketCount = await getMarketCount();
  const marketSitemapCount = Math.ceil(marketCount / MARKETS_PER_SITEMAP);

  const creatorsId = marketSitemapCount + 1;
  const tagsId = marketSitemapCount + 2;

  // Sitemap 0: Static routes + research posts
  if (id === 0) {
    const researchPosts = getResearchPosts();

    const staticRoutes: MetadataRoute.Sitemap = [
      {
        url: getURL(),
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1
      },
      {
        url: getURL('portfolio'),
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9
      },
      {
        url: getURL('markets'),
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9
      },
      {
        url: getURL('activity'),
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9
      },
      {
        url: getURL('polymarket-vs-kalshi'),
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9
      },
      {
        url: getURL('traders'),
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9
      },
      {
        url: getURL('research'),
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8
      },
      {
        url: getURL('tags'),
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.7
      },
      {
        url: getURL('creators'),
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.7
      },
      {
        url: getURL('privacy'),
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.3
      }
    ];

    const researchRoutes: MetadataRoute.Sitemap = researchPosts.map((post) => ({
      url: getURL(`research/${post.slug}`),
      lastModified: new Date(post.date),
      changeFrequency: 'monthly',
      priority: 0.8
    }));

    return [...staticRoutes, ...researchRoutes];
  }

  // Market sitemaps (ids 1 to marketSitemapCount)
  if (id >= 1 && id <= marketSitemapCount) {
    const offset = (id - 1) * MARKETS_PER_SITEMAP;
    const markets = await getMarketsPaginated(offset, MARKETS_PER_SITEMAP);

    return markets.map((market) => ({
      url: getURL(`markets/${market.event_id}`),
      lastModified: new Date(market.timestamp),
      changeFrequency: 'weekly',
      priority: 0.9
    }));
  }

  // Creators sitemap
  if (id === creatorsId) {
    const creators = await getAllCreators();

    return creators.map((creator) => ({
      url: getURL(`creators/${encodeURIComponent(creator.creator_name)}`),
      lastModified: new Date(creator.timestamp),
      changeFrequency: 'weekly',
      priority: 0.7
    }));
  }

  // Tags sitemap
  if (id === tagsId) {
    const tags = await getAllTags();

    return tags.map((tag) => ({
      url: getURL(`tags/${encodeURIComponent(tag.tag_name)}`),
      lastModified: new Date(tag.timestamp),
      changeFrequency: 'weekly',
      priority: 0.8
    }));
  }

  return [];
}
