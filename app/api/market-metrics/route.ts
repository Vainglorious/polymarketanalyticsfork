import { clickhouseClient } from '@/lib/clickhouse';

interface MarketMetrics {
  source: string;
  market_count: number;
  market_open_interest: number;
  market_volume: number;
}

export async function POST() {
  try {
    // Add a random element to the query to prevent any query-level caching
    const randomSalt = Math.random().toString(36).substring(7);

    const sqlQuery = `
      SELECT 
        source,
        count(1) as market_count,
        sum(market_open_interest) as market_open_interest,
        sum(market_volume) as market_volume
      FROM polymarket_kalshi_limitless_markets FINAL
      WHERE market_status = 'Active'
      GROUP BY 1
      ORDER BY 1 ASC
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as MarketMetrics[];

    // Add timestamp and random data to response to ensure freshness
    const response = {
      data,
      timestamp: Date.now(),
      cacheBuster: randomSalt,
      fetchTime: new Date().toISOString()
    };

    return Response.json(response, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
        Pragma: 'no-cache',
        Expires: '0',
        'Last-Modified': new Date().toUTCString(),
        ETag: `"${Date.now()}-${randomSalt}"`,
        Vary: '*'
      }
    });
  } catch (error) {
    console.error('Error running market metrics query:', error);
    return Response.json(
      {
        error: 'An error occurred while fetching market metrics data',
        timestamp: Date.now(),
        cacheBuster: Math.random().toString(36).substring(7)
      },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
          Pragma: 'no-cache',
          Expires: '0',
          'Last-Modified': new Date().toUTCString(),
          Vary: '*'
        }
      }
    );
  }
}

// Also keep GET for backwards compatibility but redirect to POST behavior
export async function GET() {
  return POST();
}
