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

interface Market {
  event_id: string;
  event_title: string;
  event_slug: string;
}

export async function POST(request: Request) {
  try {
    const { query, eventId } = await request.json();

    let sqlQuery;

    if (eventId) {
      // Fetch event details by event ID
      sqlQuery = `
        SELECT DISTINCT event_id, event_title, event_slug, description
        FROM polymarket_markets
        WHERE event_id = '${eventId}'
      `;
    } else {
      // Fetch events by title query
      sqlQuery = `
        SELECT DISTINCT event_id, event_title, event_slug, description
        FROM polymarket_markets
        WHERE event_title ILIKE '%${query}%'
        ORDER BY event_title ASC
        LIMIT 100
      `;
    }

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const markets = (await result.json()) as Market[];

    return Response.json({ data: markets });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
