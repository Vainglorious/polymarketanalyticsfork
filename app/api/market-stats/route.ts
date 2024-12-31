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
      SELECT 
          event_title as event
          , event_id
          , question
          , icon
          , case when closed = false then true else false end active 
          , count(distinct trader_id) trader_ct
          , max(volume) total_volume
      FROM polymarket_trader_positions_latest t
      INNER JOIN polymarket_markets m
          ON t.token_id = m.token_id
      GROUP BY 1,2,3,4,5
      ORDER BY 6 DESC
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
