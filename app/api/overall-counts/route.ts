import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export const revalidate = 3600;

export async function GET() {
  try {
    const result = await clickhouseClient.query({
      query: `
        SELECT
          uniq(trader_id) AS trader_ct,
          uniq(event_id) AS event_ct,
          count() AS position_ct
        FROM polymarket_trader_positions_pnl_latest
      `,
      format: 'JSONEachRow'
    });

    const counts = (await result.json()) as {
      trader_ct: number;
      event_ct: number;
      position_ct: number;
    }[];

    return NextResponse.json(
      {
        trader_count: counts[0].trader_ct,
        market_count: counts[0].event_ct,
        position_count: counts[0].position_ct
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200'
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