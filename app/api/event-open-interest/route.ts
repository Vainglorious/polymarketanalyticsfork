import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

interface OpenInterestDataPoint {
  dt: string;
  event_open_interest_total: number;
}

export async function POST(request: Request) {
  try {
    const { event_id } = await request.json();

    if (!event_id) {
      return NextResponse.json(
        { error: 'Event ID is required' },
        { status: 400 }
      );
    }

    const query = `
      SELECT 
        dt
        , event_open_interest_total
      FROM polymarket_daily_oi_by_event_v(event_id='${event_id}')
      ORDER BY dt ASC
    `;

    const result = await clickhouseClient.query({
      query,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as OpenInterestDataPoint[];

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
