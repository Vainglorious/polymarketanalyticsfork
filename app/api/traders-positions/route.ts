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

// Add interface at the top
interface TraderPosition {
  trader_name: string;
  tags: string[];
  [key: string]: any; // for other fields
}

export async function POST(request: Request) {
  try {
    const { trader_id } = await request.json();

    const sqlQuery = `
      SELECT 
        trader_id trader,
        trader_name,
        event_id,
        event_title,
        question,
        tags,
        current_shares,
        current_value,
        invested_usd,
        unrealized_gain_usd,
        realized_gain_usd,
        overall_gain_usd
      FROM polymarket_trader_positions_pnl_latest
      WHERE lower(trader_id) = lower('${trader_id}')
    `;

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as TraderPosition[];
    const trader_name = data.length > 0 ? data[0].trader_name : 'Unknown';

    return Response.json({ data, trader_name });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
