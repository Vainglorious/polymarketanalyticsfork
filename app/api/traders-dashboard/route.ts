import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

// Define a type for trader data
interface TraderData {
  trader: string;
  trader_id?: string;
  trader_name: string;
  rank: number;
  total_positions: number;
  active_positions: number;
  total_current_value: number;
  overall_gain: number;
  [key: string]: any; // For any other properties
}

interface QueryParams {
  searchQuery?: string;
  trader_id?: string;
  sortColumn?: string;
  sortDirection?: string;
  favoriteTraderIds?: string[];
}

export async function POST(request: Request) {
  try {
    // Parse and sanitize request parameters
    const params = await parseAndSanitizeParams(request);

    // Fetch main trader data (top 1000)
    const mainTraderData = await fetchMainTraderData(params);

    // Determine if we should fetch favorites
    // Only fetch favorites if:
    // 1. There's no search query (showing all traders), or
    // 2. We're looking for a specific trader by ID
    const shouldFetchFavorites = !params.searchQuery || !!params.trader_id;

    // Fetch missing favorites if needed
    const favoriteTraderData = shouldFetchFavorites
      ? await fetchMissingFavoriteTraders(
          params.favoriteTraderIds,
          mainTraderData
        )
      : [];

    // Combine and enrich the data
    const enrichedData = enrichTraderData([
      ...mainTraderData,
      ...favoriteTraderData
    ]);

    return NextResponse.json({
      data: enrichedData,
      success: true
    });
  } catch (error) {
    console.error('Error running query:', error);
    return NextResponse.json(
      {
        data: [],
        error: 'An error occurred while fetching data',
        success: false
      },
      { status: 500 }
    );
  }
}

/**
 * Parse and sanitize request parameters
 */
async function parseAndSanitizeParams(request: Request): Promise<QueryParams> {
  // Default values
  const defaultParams: QueryParams = {
    sortColumn: 'overall_gain',
    sortDirection: 'DESC',
    favoriteTraderIds: []
  };

  try {
    const body = await request.json();

    // Extract and sanitize parameters
    const searchQuery =
      typeof body.searchQuery === 'string'
        ? body.searchQuery.replace(/['"\\]/g, '')
        : undefined;

    const trader_id =
      typeof body.trader_id === 'string'
        ? body.trader_id.replace(/['"\\]/g, '')
        : undefined;

    const sortColumn =
      typeof body.sortColumn === 'string'
        ? body.sortColumn
        : defaultParams.sortColumn;

    const sortDirection = body.sortDirection === 'ASC' ? 'ASC' : 'DESC';

    const favoriteTraderIds = Array.isArray(body.favoriteTraderIds)
      ? body.favoriteTraderIds
      : defaultParams.favoriteTraderIds;

    return {
      searchQuery,
      trader_id,
      sortColumn,
      sortDirection,
      favoriteTraderIds
    };
  } catch (error) {
    // If JSON parsing fails, return default parameters
    return defaultParams;
  }
}

/**
 * Get the database column name from the frontend column ID
 */
function getDbColumn(sortColumn: string): string {
  const columnMap: { [key: string]: string } = {
    rank: 'rank',
    trader_name: 'trader_name',
    total_positions: 'total_positions',
    active_positions: 'active_positions',
    total_current_value: 'total_current_value',
    overall_gain: 'overall_gain'
  };

  return columnMap[sortColumn] || 'overall_gain';
}

/**
 * Fetch the main trader data (top 1000)
 */
async function fetchMainTraderData(params: QueryParams): Promise<TraderData[]> {
  try {
    const dbColumn = getDbColumn(params.sortColumn || '');

    // Build query with parameters to prevent SQL injection
    let query = '';
    let queryParams: Record<string, any> = {};

    if (params.trader_id) {
      query = `
        SELECT *
        FROM polymarket_trader_leaderboard
        WHERE trader = {trader_id:String}
        ORDER BY ${dbColumn} ${params.sortDirection}
        LIMIT 1000
      `;
      queryParams = { trader_id: params.trader_id };
    } else if (params.searchQuery) {
      query = `
        SELECT *
        FROM polymarket_trader_leaderboard
        WHERE trader_name ILIKE {search_pattern:String}
        OR trader ILIKE {search_pattern:String}
        ORDER BY ${dbColumn} ${params.sortDirection}
        LIMIT 1000
      `;
      queryParams = { search_pattern: `%${params.searchQuery}%` };
    } else {
      query = `
        SELECT *
        FROM polymarket_trader_leaderboard
        ORDER BY ${dbColumn} ${params.sortDirection}
        LIMIT 1000
      `;
    }

    const result = await clickhouseClient.query({
      query,
      query_params: queryParams,
      format: 'JSONEachRow'
    });

    return (await result.json()) as TraderData[];
  } catch (error) {
    console.error('Error fetching main trader data:', error);
    return [];
  }
}

/**
 * Fetch any favorite traders that weren't included in the main results
 */
async function fetchMissingFavoriteTraders(
  favoriteTraderIds: string[] = [],
  mainTraderData: TraderData[]
): Promise<TraderData[]> {
  try {
    // Early return if no favorite IDs
    if (!Array.isArray(favoriteTraderIds) || favoriteTraderIds.length === 0) {
      return [];
    }

    // Sanitize favorite trader IDs
    const sanitizedFavoriteIds = favoriteTraderIds
      .map((id) => id.replace(/['"\\]/g, ''))
      .filter(Boolean);

    if (sanitizedFavoriteIds.length === 0) {
      return [];
    }

    // Create a set of trader IDs already in the main result
    const existingTraderIds = new Set(
      mainTraderData.map((item) => item.trader || item.trader_id)
    );

    // Filter out favorite IDs that are already in the main result
    const missingFavoriteIds = sanitizedFavoriteIds.filter(
      (id) => !existingTraderIds.has(id)
    );

    if (missingFavoriteIds.length === 0) {
      return [];
    }

    // Use parameterized query to prevent SQL injection
    // ClickHouse supports array parameters
    const query = `
      SELECT *
      FROM polymarket_trader_leaderboard
      WHERE trader IN {trader_ids:Array(String)}
    `;

    const favoritesResult = await clickhouseClient.query({
      query,
      query_params: { trader_ids: missingFavoriteIds },
      format: 'JSONEachRow'
    });

    return (await favoritesResult.json()) as TraderData[];
  } catch (error) {
    console.error('Error fetching favorite traders:', error);
    return [];
  }
}

/**
 * Enrich trader data by ensuring the trader field exists
 */
function enrichTraderData(traderData: TraderData[]): TraderData[] {
  if (!Array.isArray(traderData)) {
    return [];
  }

  return traderData.map((item) => ({
    ...item,
    trader: item.trader || item.trader_id || '' // Ensure trader field is always a string
  }));
}
