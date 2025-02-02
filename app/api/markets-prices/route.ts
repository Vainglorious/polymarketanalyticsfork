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

interface PriceData {
  dt: string;
  token_id: string;
  price: number;
  question: string;
  outcomes: string[];
}

export async function POST(request: Request) {
  try {
    const { event_id } = await request.json();

    if (!event_id) {
      return Response.json({ error: 'Event ID is required' }, { status: 400 });
    }

    const sqlQuery = `
      SELECT dt, token_id, price, (m.question || ' - ' || m.outcome) question
      FROM polymarket_market_prices_timeseries p
      LEFT JOIN polymarket_markets_all m
          ON p.token_id = m.token_id
      WHERE event_id = '${event_id}'
      and m.outcome != 'No'
      ORDER BY dt, token_id
    `;

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const prices = (await result.json()) as PriceData[];

    return Response.json({ data: prices });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
