import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export const revalidate = 86400; // Cache for 1 day

export async function GET() {
  try {
    const result = await clickhouseClient.query({
      query: `
      SELECT count(distinct trader_id) trader_ct, count(distinct event_id) event_ct, count(1) position_ct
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
            'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=172800',
            'CDN-Cache-Control': 'public, max-age=86400',
            'x-cache-tag': 'polymarket-counts',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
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
