import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export const revalidate = 900; // Cache for 15 minutes

interface PriceChange {
  event_id: string;
  market_id: string;
  question: string;
  outcome: string;
  outcome_price: number;
  one_day_price_change: number;
  one_day_price_pct_change: number;
  tags: string | null;
  icon: string | null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'gainers';
  const tag = searchParams.get('tag') || null;
  const limit = parseInt(searchParams.get('limit') || '100', 10);

  try {
    // Construct the tag filter condition
    const tagFilter =
      tag && tag !== 'All' ? `AND lower(e.tags) LIKE lower('%${tag}%')` : '';

    // Construct query based on type
    const orderDirection = type === 'gainers' ? 'DESC' : 'ASC';

    // Basic query with optional tag filter
    const query = `
      SELECT 
          m.event_id,
          m.market_id,
          m.question,
          m.outcome,
          m.outcome_price,
          m.one_day_price_change,
          (m.one_day_price_change / (m.outcome_price - m.one_day_price_change)) * 100 AS one_day_price_pct_change,
          e.tags,
          m.icon
      FROM polymarket_markets_active m
      LEFT JOIN polymarket_events e ON m.event_id = e.event_id
      WHERE 1=1
        AND m.closed = false
        AND m.token_idx = 1
        AND one_day_price_change != 0  
        AND isFinite(one_day_price_change / (m.outcome_price - m.one_day_price_change))
        AND ABS(one_day_price_change / (m.outcome_price - m.one_day_price_change)) < 10 -- Limit extreme values
        ${tagFilter}
      ORDER BY one_day_price_pct_change ${orderDirection}
      LIMIT ${limit}
    `;

    const result = await clickhouseClient.query({
      query: query,
      format: 'JSONEachRow'
    });

    const priceChanges = (await result.json()) as PriceChange[];

    return NextResponse.json(priceChanges, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
      }
    });
  } catch (error) {
    console.error(`Error fetching price ${type}:`, error);
    return NextResponse.json(
      { error: `Failed to fetch price ${type}` },
      { status: 500 }
    );
  }
}
