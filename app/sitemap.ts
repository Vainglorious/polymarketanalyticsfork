import { MetadataRoute } from 'next';
import { getURL } from '@/utils/helpers';
import { clickhouseClient } from '@/lib/clickhouse';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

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

async function getAllMarkets(): Promise<Market[]> {
  // During build time, use direct database connection
  if (process.env.CLICKHOUSE_URL) {
    try {
      const sqlQuery = `
          SELECT 
            event_id,
            insert_time as timestamp
          FROM polymarket_events
          order by volume desc
      `;

      const result = await clickhouseClient.query({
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

async function getAllCreators(): Promise<Creator[]> {
  if (process.env.CLICKHOUSE_URL) {
    try {
      const sqlQuery = `
          SELECT 
            creator_name,
            max(insert_time) as timestamp
          FROM polymarket_events
          group by 1
          order by 1 asc
      `;

      const result = await clickhouseClient.query({
        query: sqlQuery,
        format: 'JSONEachRow'
      });

      return result.json();
    } catch (error) {
      console.error('Error querying database:', error);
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
      console.error('Error querying database:', error);
      return [];
    }
  }
  return [];
}

async function getResearchPosts(): Promise<Post[]> {
  const postsDirectory = path.join(process.cwd(), 'app/research/posts');

  // Check if directory exists to handle build environments where it might not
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

  // Filter posts to only include those with dates <= today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return posts.filter((post) => {
    const postDate = new Date(post.date);
    postDate.setHours(0, 0, 0, 0);
    return postDate <= today;
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [markets, creators, tags, researchPosts] = await Promise.all([
    getAllMarkets(),
    getAllCreators(),
    getAllTags(),
    getResearchPosts()
  ]);

  // Base URLs that are always included
  const routes = [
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
    // {
    //   url: getURL('activity'),
    //   lastModified: new Date(),
    //   changeFrequency: 'daily',
    //   priority: 0.9
    // },
    {
      url: getURL('polymarket-vs-kalshi'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: getURL('tags'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9
    },
    {
      url: getURL('creators'),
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
      url: getURL('terminal'),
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
    changeFrequency: 'daily' as const,
    priority: 0.9
  }));

  // Add creator URLs
  const creatorRoutes = creators.map((creator) => ({
    url: getURL(`creators/${encodeURIComponent(creator.creator_name)}`),
    lastModified: new Date(creator.timestamp),
    changeFrequency: 'weekly' as const,
    priority: 0.7
  }));

  // Add tag URLs
  const tagRoutes = tags.map((tag) => ({
    url: getURL(`tags/${encodeURIComponent(tag.tag_name)}`),
    lastModified: new Date(tag.timestamp),
    changeFrequency: 'weekly' as const,
    priority: 0.8
  }));

  // Add research post URLs
  const researchPostRoutes = researchPosts.map((post) => ({
    url: getURL(`research/${post.slug}`),
    lastModified: new Date(post.date),
    changeFrequency: 'monthly' as const,
    priority: 0.8
  }));

  return [
    ...routes,
    ...marketRoutes,
    ...creatorRoutes,
    ...tagRoutes,
    ...researchPostRoutes
  ];
}
