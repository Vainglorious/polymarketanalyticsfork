import { NextResponse } from 'next/server';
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

interface HistoryItem {
  dt: string;
  event_id: string;
  event_title: string;
  position: string;
  day_pnl: number;
  pre_day_pnl: number;
  day_change: number;
}

export async function POST(request: Request) {
  try {
    const { trader_id, event_title } = await request.json();

    const lowercaseId = trader_id.toLowerCase();

    const query = `
      SELECT 
        dt
        , event_id
        , event_title
        , position
        , day_change
      FROM polymarket_trader_positions_pnl_timeseries_v(trader_id = '${lowercaseId}')
      where 1=1
      ${event_title ? 'and event_title = {event_title: String}' : ''}
      qualify abs(day_change) >= 1
    `;

    const result = await client.query({
      query,
      query_params: {
        event_title: event_title || ''
      },
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as HistoryItem[];

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
