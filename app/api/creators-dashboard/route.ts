import { clickhouseClient } from '@/lib/clickhouse';
import { SortingState } from '@tanstack/react-table';

export interface CreatorData {
  creator_name: string;
  creator_url: string | null;
  creator_image: string | null;
  market_count: number;
  active_market_count: number;
  total_volume: number;
  open_interest: number;
  // Note: isFavorite cannot be determined solely from the events table here.
  // It will need to be joined/added later if required based on user favorites.
}

export const dynamic = 'force-dynamic'; // Disable caching

// Helper function to map table sorting state to SQL ORDER BY clause
function getOrderByClause(sorting: SortingState | undefined): string {
  if (!sorting || sorting.length === 0) {
    return 'ORDER BY open_interest DESC'; // Updated default sort
  }
  const sort = sorting[0];
  const columnMap: Record<string, string> = {
    creator_name: 'creator_name',
    market_count: 'market_count',
    active_market_count: 'active_market_count',
    total_volume: 'total_volume',
    open_interest: 'open_interest'
  };
  const sqlColumn = columnMap[sort.id];
  if (!sqlColumn) {
    return 'ORDER BY open_interest DESC'; // Fallback to default if column unknown
  }
  const direction = sort.desc ? 'DESC' : 'ASC';
  return `ORDER BY ${sqlColumn} ${direction}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { searchQuery, sorting } = body as {
      searchQuery?: string;
      sorting?: SortingState;
    };

    // Basic sanitization for searchQuery
    const sanitizedSearchQuery = searchQuery
      ? String(searchQuery).replace(/'/g, "''")
      : null;

    const orderByClause = getOrderByClause(sorting);

    // Add search query filter if provided
    const searchFilter = sanitizedSearchQuery
      ? `AND creator_name ILIKE '%${sanitizedSearchQuery}%'`
      : '';

    const sqlQuery = `
      WITH moi AS (
          SELECT 
              m.event_id, 
              MAX(oi.amount) AS market_open_interest_total
          FROM polymarket_markets_all m
          LEFT JOIN polymarket_market_open_interest_latest oi final ON m.condition_id = oi.id
          GROUP BY m.event_id, m.market_id, m.condition_id
      ),

      eoi AS (
          SELECT 
              event_id, 
              SUM(market_open_interest_total) AS total_open_interest
          FROM moi
          GROUP BY event_id
      )
      SELECT
        creator_name,
        creator_url,
        creator_image,
        COUNT(*) AS market_count,
        count(case when closed = 'false' then 1 else null end) active_market_count,
        SUM(volume) AS total_volume,
        sum(COALESCE(eoi.total_open_interest, 0)) AS open_interest
      FROM polymarket_events e
      LEFT JOIN eoi ON e.event_id = eoi.event_id
      WHERE creator_name != '' ${searchFilter}
      GROUP BY 1,2,3
      ${orderByClause}
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rawData = await result.json();

    if (!Array.isArray(rawData)) {
      return Response.json({ data: [] });
    }

    // Ensure correct types (ClickHouse might return strings)
    const stats = rawData.map((stat: any) => ({
      creator_name: stat.creator_name,
      creator_url: stat.creator_url || null,
      creator_image: stat.creator_image || null,
      market_count: Number(stat.market_count || 0),
      active_market_count: Number(stat.active_market_count || 0),
      total_volume: Math.round(Number(stat.total_volume || 0)),
      open_interest: Math.round(Number(stat.open_interest || 0))
    })) as CreatorData[];

    return Response.json(
      { data: stats },
      {
        headers: {
          'Cache-Control': 'no-store'
        }
      }
    );
  } catch (error) {
    console.error('Error running creator dashboard query:', error);
    return Response.json(
      { error: 'An error occurred while fetching creator data', data: [] },
      { status: 500 }
    );
  }
}
