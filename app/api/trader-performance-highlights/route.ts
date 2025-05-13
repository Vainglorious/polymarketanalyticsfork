import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export const revalidate = 300; // Cache for 5 minutes

interface PerformanceHighlight {
  trader_id: string;
  trader_name: string | null;
  event_id: string;
  event_title: string;
  icon: string | null;
  overall_gain: number;
  rank: number;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type'); // 'Big Wins' or 'Big Losses'

  if (!type || (type !== 'Big Wins' && type !== 'Big Losses')) {
    return NextResponse.json(
      { error: "Invalid type parameter. Must be 'Big Wins' or 'Big Losses'." },
      { status: 400 }
    );
  }

  try {
    const query = `
      SELECT 
        trader_id,
        trader_name,
        event_id,
        event_title,
        icon,
        overall_gain,
        rank
      FROM polymarket_big_wins_losses
      WHERE type = {type:String}
      ORDER BY rank ASC
    `;

    const result = await clickhouseClient.query({
      query: query,
      query_params: {
        type: type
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
    console.error(`Error fetching ${type}:`, error);
    return NextResponse.json(
      { error: `Failed to fetch ${type}` },
      { status: 500 }
    );
  }
}
