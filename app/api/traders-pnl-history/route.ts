import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

interface PnLDataPoint {
  dt: string;
  daily_pnl_usd: number;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const trader_id = searchParams.get('trader_id');
    const event_title = searchParams.get('event_title');

    if (!trader_id) {
      return NextResponse.json(
        { error: 'trader_id is required' },
        { status: 400 }
      );
    }

    const lowercaseId = trader_id.toLowerCase();

    const query = `
      SELECT 
        dt
        , sum(day_pnl) daily_pnl_usd
      FROM polymarket_trader_positions_pnl_timeseries_v(trader_id = '${lowercaseId}')
      where 1=1
      ${event_title ? 'and event_title = {event_title: String}' : ''}
      group by 1
      order by 1 asc
    `;

    const result = await clickhouseClient.query({
      query,
      query_params: {
        event_title: event_title || ''
      },
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as PnLDataPoint[];

    return NextResponse.json({ data },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=59'
        }
      });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
