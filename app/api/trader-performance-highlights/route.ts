import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export const revalidate = 900; // Cache for 15 minutes

interface PerformanceHighlight {
  period: string;
  type: string;
  trader_id: string;
  trader_name: string | null;
  event_id: string;
  event_title: string;
  icon: string | null;
  overall_gain: number;
  closeddate: string | null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type'); // 'Wins' or 'Losses'
  const period = searchParams.get('period'); // '1D', '1W', '1M'

  if (!type || (type !== 'Wins' && type !== 'Losses')) {
    return NextResponse.json(
      { error: "Invalid type parameter. Must be 'Wins' or 'Losses'." },
      { status: 400 }
    );
  }

  if (!period || !['1D', '1W', '1M'].includes(period)) {
    return NextResponse.json(
      { error: "Invalid period parameter. Must be '1D', '1W', or '1M'." },
      { status: 400 }
    );
  }

  try {
    const orderByDirection = type === 'Wins' ? 'DESC' : 'ASC';
    const query = `
      SELECT 
        period,
        type,
        trader_id,
        trader_name,
        event_id,
        event_title,
        icon,
        overall_gain,
        closeddate
      FROM polymarket_big_wins_losses
      WHERE type = {type:String} AND period = {period:String}
      ORDER BY overall_gain ${orderByDirection}
      LIMIT 10
    `;

    const result = await clickhouseClient.query({
      query: query,
      query_params: {
        type: type,
        period: period
      },
      format: 'JSONEachRow'
    });

    const highlights = (await result.json()) as PerformanceHighlight[];

    return NextResponse.json(highlights, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
      }
    });
  } catch (error) {
    console.error(`Error fetching ${type} for period ${period}:`, error);
    return NextResponse.json(
      { error: `Failed to fetch ${type} for period ${period}` },
      { status: 500 }
    );
  }
}
