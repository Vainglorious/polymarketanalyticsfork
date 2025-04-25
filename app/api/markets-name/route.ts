import { clickhouseClient } from '@/lib/clickhouse';

interface Market {
  event_id: string;
  title: string;
  description: string;
}

export async function POST(request: Request) {
  try {
    const { eventId } = await request.json();

    if (!eventId) {
      return Response.json({ error: 'Event ID is required' }, { status: 400 });
    }

    const sqlQuery = `
      SELECT event_id, title, description
      FROM polymarket_events
      WHERE event_id = '${eventId}'
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const markets = (await result.json()) as Market[];

    // Ensure we return the correct structure even if no market is found
    const responseData = markets.length > 0 ? markets : [];

    return Response.json({ data: responseData });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
