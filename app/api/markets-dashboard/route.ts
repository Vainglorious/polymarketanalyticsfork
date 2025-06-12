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
  creator_image: string | null;
  creator_url: string | null;
  total_open_interest: number;
  isFavorite?: boolean;
}

export const dynamic = 'force-dynamic'; // Disable caching for this route

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { tag, creator, eventId, searchQuery, eventIds } = body;

    const decodedTag = tag ? decodeURIComponent(tag) : null;
    const sanitizedSearchQuery = searchQuery
      ? String(searchQuery).replace(/'/g, "''")
      : null;

    let eventIdFilter = '';
    if (eventId) {
      eventIdFilter = `AND e.event_id = '${eventId}'`;
    } else if (eventIds && Array.isArray(eventIds) && eventIds.length > 0) {
      const sanitizedEventIds = eventIds.map((id) =>
        String(id).replace(/'/g, "''")
      );
      eventIdFilter = `AND e.event_id IN (${sanitizedEventIds.map((id) => `'${id}'`).join(',')})`;
    }

    const sqlQuery = `
      WITH moi AS (
        SELECT 
          m.event_id, 
          MAX(oi.amount) AS market_open_interest_total
        FROM polymarket_markets_all m
        LEFT JOIN polymarket_market_open_interest_latest oi final ON m.condition_id = oi.id
        GROUP BY m.event_id, m.market_id, m.condition_id
      ),
      event_oi AS (
        SELECT 
          event_id, 
          SUM(market_open_interest_total) AS total_open_interest
        FROM moi
        GROUP BY event_id
      )
      SELECT 
        e.event_id, 
        e.slug, 
        e.title, 
        e.startdate, 
        e.enddate, 
        e.icon, 
        e.closed, 
        e.volume, 
        e.tags, 
        e.creator_name,
        e.creator_image,
        e.creator_url,
        COALESCE(eo.total_open_interest, 0) AS total_open_interest
      FROM polymarket_events e
      LEFT JOIN event_oi eo ON e.event_id = eo.event_id
      WHERE 1=1
      ${decodedTag ? `AND e.tags ILIKE '%${decodedTag}%'` : ''}
      ${creator ? `AND e.creator_name ILIKE '${creator}'` : ''}
      ${eventIdFilter}
      ${sanitizedSearchQuery ? `AND e.title ILIKE '%${sanitizedSearchQuery}%'` : ''}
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
      total_open_interest: Number(stat.total_open_interest || 0),
      creator_image: stat.creator_image || null,
      creator_url: stat.creator_url || null,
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
