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

interface PnLDataPoint {
  dt: string;
  daily_pnl_usd: number;
}

export async function POST(request: Request) {
  try {
    const { trader_id } = await request.json();

    const lowercaseId = trader_id.toLowerCase();

    const sqlQuery = `
      SELECT *
      FROM polymarket_trader_pnl_timeseries_v(trader_id = '${lowercaseId}')
      ORDER BY dt ASC
    `;

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as PnLDataPoint[];
    return Response.json({ data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
