import { clickhouseClient } from '@/lib/clickhouse';

interface MarketMetrics {
  source: string;
  market_count: number;
  market_open_interest: number;
  market_volume: number;
}

export async function GET() {
  try {
    const sqlQuery = `
      SELECT 
        source,
        count(1) as market_count,
        sum(market_open_interest) as market_open_interest,
        sum(market_volume) as market_volume
      FROM polymarket_kalshi_limitless_markets
      WHERE market_status = 'Active'
      GROUP BY 1
      ORDER BY 1 ASC
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as MarketMetrics[];

    return Response.json(
      { data },
      {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          Expires: '0'
        }
      }
    );
  } catch (error) {
    console.error('Error running market metrics query:', error);
    return Response.json(
      { error: 'An error occurred while fetching market metrics data' },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
          Expires: '0'
        }
      }
    );
  }
}
