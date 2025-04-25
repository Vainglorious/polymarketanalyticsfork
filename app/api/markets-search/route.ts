import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export async function POST(request: Request) {
  const { query } = await request.json();
  try {
    const sqlQuery = `
        SELECT event_id, title event_title, slug event_slug, enddate, closed
        FROM polymarket_events
        WHERE title ILIKE '%${query}%'
        ORDER BY title ASC
        LIMIT 25
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const markets = await result.json();
    return NextResponse.json({ data: markets });
  } catch (error) {
    console.error('Error running query:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
