import { createClient } from '@clickhouse/client';

interface Trader {
  trader_name: string;
}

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
  const { trader_id } = await request.json();

  if (!trader_id) {
    return Response.json({ error: 'trader_id is required' }, { status: 400 });
  }

  try {
    const result = await client.query({
      query: `
        SELECT trader_name 
        FROM polymarket_traders
        WHERE lower(trader_id) = lower('${trader_id}')
        LIMIT 1
      `,
      format: 'JSONEachRow'
    });

    const traders = (await result.json()) as Trader[];
    const trader = traders[0];

    return Response.json({
      trader_name: trader?.trader_name || trader_id
    });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching trader name' },
      { status: 500 }
    );
  }
}
