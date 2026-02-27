import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export const revalidate = 900; // Cache for 15 minutes

interface Event {
  event_id: string;
  title: string;
  enddate?: string; // For ending soon
  startdate?: string; // For new markets
  icon: string | null;
  volume: number;
  tags: string | null; // Added tags
  // tags: string[] | null; // Removed
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100); // cap at 100

  try {
    let query = '';
    if (type === 'endingSoon') {
      query = `
        SELECT event_id, title, enddate, icon, volume, tags
        FROM polymarket_events
        WHERE active = true
          AND closed = false
          AND archived = false
          AND enddate >= now()
          AND enddate <= now() + INTERVAL 1 DAY
        ORDER BY enddate ASC
        LIMIT ${limit}

      `;
    } else if (type === 'newMarkets') {
      query = `
        SELECT event_id, title, startdate, icon, volume, tags
        FROM polymarket_events
        WHERE active = true
          AND closed = false
          AND archived = false
          AND startdate >= now() - INTERVAL 1 DAY
          AND startdate <= now()
        ORDER BY startdate DESC
        LIMIT ${limit}

      `;
    } else {
      return NextResponse.json(
        { error: 'Invalid type parameter' },
        { status: 400 }
      );
    }

    const result = await clickhouseClient.query({
      query: query,
      format: 'JSONEachRow'
    });

    const events = (await result.json()) as Event[];

    return NextResponse.json(events, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'CDN-Cache-Control': 'public, max-age=300',
        'x-cache-tag': 'polymarket-events',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    });
  } catch (error) {
    console.error(`Error fetching ${type} events:`, error);
    return NextResponse.json(
      { error: `Failed to fetch ${type} events` },
      { status: 500 }
    );
  }
}
