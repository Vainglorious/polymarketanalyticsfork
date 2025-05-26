import { clickhouseClient } from '@/lib/clickhouse';
import { NextRequest, NextResponse } from 'next/server';

interface PricePoint {
  dttm: string; // ISO string representation of DateTime
  price: number;
  outcomeName: string;
  source: string;
  market: string;
}

// Define the fixed list of featured market titles
// const FEATURED_MARKET_TITLES = [
//   'NBA Champion in 2025',
//   'US Recession in 2025',
//   'How High Bitcoin in 2025' // Note: Actual market name in DB might vary
// ];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const titlesParam = searchParams.get('titles');

    let featuredMarketTitles: string[] = [];

    if (titlesParam) {
      featuredMarketTitles = titlesParam
        .split(',')
        .map((title) => decodeURIComponent(title));
    } else {
      // Fallback or error if titles are essential and not provided
      // For now, let's proceed with an empty array, or you might return an error:
      // return NextResponse.json({ error: 'Market titles are required.' }, { status: 400 });
      // Or use a default list if that's desired for some reason, though the goal is to pass them
    }

    if (featuredMarketTitles.length === 0) {
      // If no titles provided and you don't want to query for everything or have a default,
      // you might return empty data or an error.
      // For this example, let's return empty if no titles are passed.
      return NextResponse.json({});
    }

    // Construct the IN clause for market titles securely
    const marketTitlesInClause = featuredMarketTitles
      .map((title) => `'${title.replace(/'/g, "''")}'`)
      .join(',');

    const sqlQuery = `
      SELECT
        formatDateTime(dttm, '%Y-%m-%dT%H:%i:%SZ') AS dttm,
        price,
        name AS outcomeName,
        source,
        market
      FROM polymarket_kalshi_market_prices_hourly
      WHERE market IN (${marketTitlesInClause})
      ORDER BY market ASC, source ASC, outcomeName ASC, dttm ASC
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rawData: PricePoint[] = await result.json();

    // Group data by market title
    const responseData: Record<string, PricePoint[]> = {};
    featuredMarketTitles.forEach((title) => {
      responseData[title] = []; // Initialize with empty array
    });

    rawData.forEach((item: PricePoint) => {
      if (responseData[item.market]) {
        responseData[item.market].push(item);
      }
    });

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching featured market prices:', error);
    // It's good practice to not expose raw error messages to the client
    // Type assertion for error
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      {
        error: 'An error occurred while fetching featured market data.',
        details: errorMessage
      },
      { status: 500 }
    );
  }
}

// Optional: Add a handler for other methods if necessary, e.g., to return 405
export async function POST() {
  return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
}
// Add other methods (PUT, DELETE, PATCH) as needed, returning 405
export async function PUT() {
  return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
}
export async function DELETE() {
  return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
}
export async function PATCH() {
  return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
}
