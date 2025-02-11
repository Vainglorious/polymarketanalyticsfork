import { createClient } from '@clickhouse/client';

const clickhouseUrl = process.env.CLICKHOUSE_URL
  ? process.env.CLICKHOUSE_URL
  : (() => {
      throw new Error('CLICKHOUSE_URL is not defined');
    })();

const client = createClient({
  url: clickhouseUrl,
  username: process.env.CLICKHOUSE_USER,
  password: process.env.CLICKHOUSE_PASSWORD,
  database: process.env.CLICKHOUSE_DB
});

export interface MarketStats {
  event_id: string;
  slug: string;
  title: string;
  startdate: string;
  enddate: string;
  icon: string;
  closed: boolean;
  volume: number;
  tags: string[];
  creator_name: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { tag, creator } = body;

    const decodedTag = tag ? decodeURIComponent(tag) : null;

    const sqlQuery = `
      select 
        event_id
        , slug
        , title
        , startdate
        , enddate
        , icon
        , closed
        , volume
        , tags
        , creator_name
      from polymarket_events
      ${decodedTag ? `where tags like '%${decodedTag}%'` : ''}
      ${creator ? `where creator_name = '${creator}'` : ''}
    `;

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rawStats = await result.json();
    const stats = rawStats.map((stat: any) => ({
      ...stat,
      tags: stat.tags
        ? stat.tags.split(';').map((tag: string) => tag.trim())
        : []
    })) as MarketStats[];

    return Response.json({ data: stats });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
