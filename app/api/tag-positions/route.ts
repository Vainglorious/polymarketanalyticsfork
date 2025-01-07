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

interface TagPosition {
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
  tags: string;
}

export async function POST(request: Request) {
  try {
    const { tag } = await request.json();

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
        e.tags
      FROM polymarket_trader_pnl_current_v t
      LEFT JOIN polymarket_events e
        ON t.event_id = e.event_id
      WHERE e.tags LIKE '%${tag}%'
      ORDER BY abs(t.overall_gain_usd) DESC
      LIMIT 10000
    `;

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as TagPosition[];

    return Response.json({ data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
