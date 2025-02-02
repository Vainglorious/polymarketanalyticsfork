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
      whereClause = `WHERE e.creator_name = '${creator}'`;
    } else if (decodedTag) {
      whereClause = `WHERE e.tags LIKE '%${decodedTag}%'`;
    }

    const sqlQuery = `
      SELECT 
        t.trader_id,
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
        e.creator_name
      FROM polymarket_trader_positions_pnl_latest t
      LEFT JOIN polymarket_events e
        ON t.event_id = e.event_id
      ${whereClause}
      ORDER BY abs(t.overall_gain_usd) DESC
      LIMIT 10000
    `;

    const result = await client.query({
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
