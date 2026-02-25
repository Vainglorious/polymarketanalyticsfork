import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export const revalidate = 900;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');

    const result = await clickhouseClient.query({
      query: `
        SELECT
          e.event_id,
          m.market_id,
          e.title AS event_title,
          if(m.groupitemtitle = '', e.title, m.groupitemtitle) AS market_title,
          toDate(e.startdate) AS event_start_date,
          toDate(e.enddate) AS event_end_date,
          e.tags AS event_tags,
          e.icon AS event_icon,
          m.icon AS market_icon,
          m.volume AS market_volume,
          m.one_day_price_change,
          m.outcome AS outcome_1_title,
          m.outcome_price AS outcome_1_price,
          (m.one_day_price_change / nullIf(m.outcome_price - m.one_day_price_change, 0)) AS one_day_price_change_pct
        FROM polymarket_markets_active m
        INNER JOIN polymarket_events e ON m.event_id = e.event_id
        WHERE m.closed = FALSE
        ORDER BY m.one_day_price_change DESC
        LIMIT ${limit}
      `,
      format: 'JSONEachRow'
    });

    const data = await result.json();

    return NextResponse.json(
      { data },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        }
      }
    );
  } catch (error) {
    console.error('Error fetching home prices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch home prices' },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}