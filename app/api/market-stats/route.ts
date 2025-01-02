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
  event: string;
  event_id: string;
  question: string;
  icon: string;
  active: boolean;
  trader_ct: number;
  total_volume: number;
}

export async function POST(request: Request) {
  try {
    const sqlQuery = `
      select * from polymarket_markets_dashboard
    `;

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const stats = (await result.json()) as MarketStats[];

    return Response.json({ data: stats });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
