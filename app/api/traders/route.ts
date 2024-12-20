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
  const { query } = await request.json();
  try {
    console.log(query);
    const sqlQuery = `
      SELECT trader_id, trader_name 
      FROM polymarket_traders
      WHERE trader_name ILIKE '%${query}%'
      and trader_name not like 'Anon (%'
      ORDER BY trader_name ASC
      LIMIT 25
    `;

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const traders = await result.json();
    return Response.json({ data: traders });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
