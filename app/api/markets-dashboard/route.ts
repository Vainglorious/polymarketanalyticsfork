import { clickhouseClient } from '@/lib/clickhouse';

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

export const dynamic = 'force-dynamic'; // Disable caching for this route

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
      where 1=1
      ${decodedTag ? `AND tags ilike '%${decodedTag}%'` : ''}
      ${creator ? `AND creator_name ilike '${creator}'` : ''}
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rawStats = await result.json();

    if (!Array.isArray(rawStats)) {
      return Response.json({ data: [] });
    }

    const stats = rawStats.map((stat: any) => ({
      ...stat,
      tags: stat.tags
        ? stat.tags.split(';').map((tag: string) => tag.trim())
        : []
    })) as MarketStats[];

    return Response.json(
      { data: stats },
      {
        headers: {
          'Cache-Control': 'no-store'
        }
      }
    );
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data', data: [] },
      { status: 500 }
    );
  }
}
