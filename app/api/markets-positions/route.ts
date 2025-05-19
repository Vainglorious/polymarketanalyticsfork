import { clickhouseClient } from '@/lib/clickhouse';

interface Position {
  trader_id: string;
  trader_name: string;
  event_id: string;
  event_title: string;
  question: string;
  current_shares: number;
  current_value: number;
  invested_usd: number;
  unrealized_gain_usd: number;
  realized_gain_usd: number;
  overall_gain_usd: number;
  tags?: string;
  creator_name?: string;
  market_icon?: string;
  trader_tags?: string;
}

export async function POST(request: Request) {
  try {
    const { event_id, creator, tag } = await request.json();

    // Decode the tag parameter
    const decodedTag = tag ? decodeURIComponent(tag) : null;

    // Build the WHERE clause based on the provided filters
    let whereClause = '';
    if (event_id) {
      whereClause = `WHERE t.event_id = '${event_id}'`;
    } else if (creator) {
      whereClause = `WHERE e.creator_name ilike '${creator}'`;
    } else if (decodedTag) {
      whereClause = `WHERE e.tags ilike '%${decodedTag}%'`;
    }

    const sqlQuery = `
      SELECT 
        t.trader_id trader_id,
        t.trader_name,
        t.event_id,
        t.event_title,
        t.question,
        t.current_shares,
        t.current_value,
        t.invested_usd,
        t.unrealized_gain_usd,
        t.realized_gain_usd,
        t.overall_gain_usd,
        e.tags,
        e.creator_name,
        t.market_icon,
        tt.tags trader_tags
      FROM polymarket_trader_positions_pnl_latest t
      LEFT JOIN polymarket_events e
        ON t.event_id = e.event_id
      LEFT JOIN polymarket_trader_tags as tt
        ON lower(t.trader_id) = lower(tt.trader_id)
      ${whereClause}
      ORDER BY abs(t.overall_gain_usd) DESC
      LIMIT 10000
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as Position[];

    return Response.json({ data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
