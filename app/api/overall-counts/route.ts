import { createClient } from '@clickhouse/client';
import { NextResponse } from 'next/server';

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

export async function GET() {
  try {
    const result = await client.query({
      query: `
      SELECT count(distinct trader_id) trader_ct, count(distinct event_id) event_ct
      FROM polymarket_trader_pnl_current_v
      `,
      format: 'JSONEachRow'
    });

    const counts = (await result.json()) as {
      trader_ct: number;
      event_ct: number;
    }[];
    return NextResponse.json(
      {
        trader_count: counts[0].trader_ct,
        market_count: counts[0].event_ct
      },
      {
        headers: {
          'Cache-Control':
            'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0'
        }
      }
    );
  } catch (error) {
    console.error('Error fetching counts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch counts' },
      { status: 500 }
    );
  }
}
