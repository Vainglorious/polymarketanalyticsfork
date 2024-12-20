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

export async function POST(request: Request) {
  try {
    const query = `
      SELECT 
        trader_id trader,
        trader_name,
        overall_gain overall_gain_usd,
        total_positions,
        active_positions,
        total_current_value
      FROM polymarket_pnl_leaderboard_v
    `;

    const result = await client.query({
      query,
      format: 'JSONEachRow'
    });

    const trader_pnl_data = await result.json();

    return Response.json({ data: trader_pnl_data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
