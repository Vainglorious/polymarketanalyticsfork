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
  description: string;
  volume: number;
  enddate: string;
  icon: string;
  tags: string;
  creator_name: string;
  closed: boolean;
}

export async function POST(request: Request) {
  try {
    const { eventId } = await request.json();

    if (!eventId) {
      return Response.json({ error: 'Event ID is required' }, { status: 400 });
    }

    const sqlQuery = `
      SELECT event_id, title as event_title, slug as event_slug, description, volume, enddate, icon, tags, creator_name, closed
      FROM polymarket_events
      WHERE event_id = '${eventId}'
    `;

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
