import { clickhouseClient } from '@/lib/clickhouse';
import { SortingState } from '@tanstack/react-table';

export interface CreatorData {
  creator_name: string;
  market_count: number;
  total_volume: number;
  // Note: isFavorite cannot be determined solely from the events table here.
  // It will need to be joined/added later if required based on user favorites.
}

export const dynamic = 'force-dynamic'; // Disable caching

// Helper function to map table sorting state to SQL ORDER BY clause
function getOrderByClause(sorting: SortingState | undefined): string {
  if (!sorting || sorting.length === 0) {
    return 'ORDER BY total_volume DESC'; // Default sort
  }
  const sort = sorting[0];
  const columnMap: Record<string, string> = {
    creator_name: 'creator_name',
    market_count: 'market_count',
    total_volume: 'total_volume'
  };
  const sqlColumn = columnMap[sort.id];
  if (!sqlColumn) {
    return 'ORDER BY total_volume DESC'; // Fallback to default if column unknown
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

    // Exclude creators that are NULL or empty strings
    const creatorFilter = `creator_name IS NOT NULL AND creator_name != ''`;

    // Add search query filter if provided
    const searchFilter = sanitizedSearchQuery
      ? `AND creator_name ILIKE '%${sanitizedSearchQuery}%'`
      : '';

    const sqlQuery = `
      SELECT
        creator_name,
        COUNT(*) AS market_count,
        SUM(volume) AS total_volume
      FROM polymarket_events
      WHERE ${creatorFilter} ${searchFilter}
      GROUP BY creator_name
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
      market_count: Number(stat.market_count || 0),
      total_volume: Math.round(Number(stat.total_volume || 0))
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
