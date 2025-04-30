import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export async function GET() {
  try {
    // Query for distinct Events (using market title)
    const eventsQuery = `
      SELECT DISTINCT e.title AS event
      FROM polymarket_events e
      ORDER BY event;
    `;

    // Query for distinct Markets (using sub_market title)
    const marketsQuery = `
      SELECT DISTINCT m.groupitemtitle AS sub_market
      FROM polymarket_markets_active m
      WHERE m.groupitemtitle IS NOT NULL AND m.groupitemtitle != ''
      ORDER BY sub_market;
    `;

    // Query for distinct Outcomes
    const outcomesQuery = `
      SELECT DISTINCT m.outcome
      FROM polymarket_markets_active m
      WHERE m.outcome IS NOT NULL AND m.outcome != ''
      ORDER BY outcome;
    `;

    const [eventsResult, marketsResult, outcomesResult] = await Promise.all([
      clickhouseClient.query({ query: eventsQuery, format: 'JSONEachRow' }),
      clickhouseClient.query({ query: marketsQuery, format: 'JSONEachRow' }),
      clickhouseClient.query({ query: outcomesQuery, format: 'JSONEachRow' })
    ]);

    const eventsData: { event: string }[] = await eventsResult.json();
    const marketsData: { sub_market: string }[] = await marketsResult.json();
    const outcomesData: { outcome: string }[] = await outcomesResult.json();

    const uniqueEvents = eventsData.map((row) => row.event);
    const uniqueMarkets = marketsData.map((row) => row.sub_market);
    const uniqueOutcomes = outcomesData.map((row) => row.outcome);

    return NextResponse.json({
      data: {
        uniqueEvents,
        uniqueMarkets,
        uniqueOutcomes
      },
      success: true
    });
  } catch (error) {
    console.error('Error fetching terminal filter options:', error);
    return NextResponse.json(
      {
        data: { uniqueEvents: [], uniqueMarkets: [], uniqueOutcomes: [] },
        error: 'An error occurred while fetching filter options',
        success: false
      },
      { status: 500 }
    );
  }
}
