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
    const sqlQuery = `
        SELECT DISTINCT event_id, event_title, event_slug
        FROM polymarket_markets
        WHERE event_title ILIKE '%${query}%'
        ORDER BY event_title ASC
        LIMIT 25
    `;

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const markets = await result.json();
    return Response.json({ data: markets });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
