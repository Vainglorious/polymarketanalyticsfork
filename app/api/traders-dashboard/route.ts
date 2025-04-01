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
  getGlobalRange?: boolean;
  minPnL?: number;
  maxPnL?: number;
  minActivePositions?: number;
  maxActivePositions?: number;
  minWinAmount?: number;
  maxWinAmount?: number;
  minLossAmount?: number;
  maxLossAmount?: number;
  minWinRate?: number;
  maxWinRate?: number;
  minCurrentValue?: number;
  maxCurrentValue?: number;
  minTotalPositions?: number;
  maxTotalPositions?: number;
}

interface GlobalRange {
  minPnL: number;
  maxPnL: number;
  minActivePositions: number;
  maxActivePositions: number;
  minWinAmount: number;
  maxWinAmount: number;
  minLossAmount: number;
  maxLossAmount: number;
  minWinRate: number;
  maxWinRate: number;
  minCurrentValue: number;
  maxCurrentValue: number;
  minTotalPositions: number;
  maxTotalPositions: number;
}

export async function POST(request: Request) {
  try {
    // Parse and sanitize request parameters
    const params = await parseAndSanitizeParams(request);

    // If requesting global range, return min/max values
    if (params.getGlobalRange) {
      const result = await clickhouseClient.query({
        query: `
          SELECT 
            min(overall_gain) as minPnL,
            max(overall_gain) as maxPnL,
            min(active_positions) as minActivePositions,
            max(active_positions) as maxActivePositions,
            min(win_amount) as minWinAmount,
            max(win_amount) as maxWinAmount,
            min(loss_amount) as minLossAmount,
            max(loss_amount) as maxLossAmount,
            min(win_rate * 100) as minWinRate,
            max(win_rate * 100) as maxWinRate,
            min(total_current_value) as minCurrentValue,
            max(total_current_value) as maxCurrentValue,
            min(total_positions) as minTotalPositions,
            max(total_positions) as maxTotalPositions
          FROM polymarket_trader_leaderboard
          where win_amount < 25000000
        `,
        format: 'JSONEachRow'
      });

      const range = (await result.json()) as GlobalRange[];
      return NextResponse.json({
        minPnL: range[0].minPnL,
        maxPnL: range[0].maxPnL,
        minActivePositions: range[0].minActivePositions,
        maxActivePositions: range[0].maxActivePositions,
        minWinAmount: range[0].minWinAmount,
        maxWinAmount: range[0].maxWinAmount,
        minLossAmount: range[0].minLossAmount,
        maxLossAmount: range[0].maxLossAmount,
        minWinRate: range[0].minWinRate,
        maxWinRate: range[0].maxWinRate,
        minCurrentValue: range[0].minCurrentValue,
        maxCurrentValue: range[0].maxCurrentValue,
        minTotalPositions: range[0].minTotalPositions,
        maxTotalPositions: range[0].maxTotalPositions,
        success: true
      });
    }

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

    const getGlobalRange =
      typeof body.getGlobalRange === 'boolean' ? body.getGlobalRange : false;

    const minPnL = typeof body.minPnL === 'number' ? body.minPnL : undefined;
    const maxPnL = typeof body.maxPnL === 'number' ? body.maxPnL : undefined;
    const minActivePositions =
      typeof body.minActivePositions === 'number'
        ? body.minActivePositions
        : undefined;
    const maxActivePositions =
      typeof body.maxActivePositions === 'number'
        ? body.maxActivePositions
        : undefined;

    const minWinAmount =
      typeof body.minWinAmount === 'number' ? body.minWinAmount : undefined;
    const maxWinAmount =
      typeof body.maxWinAmount === 'number' ? body.maxWinAmount : undefined;
    const minLossAmount =
      typeof body.minLossAmount === 'number' ? body.minLossAmount : undefined;
    const maxLossAmount =
      typeof body.maxLossAmount === 'number' ? body.maxLossAmount : undefined;
    const minWinRate =
      typeof body.minWinRate === 'number' ? body.minWinRate : undefined;
    const maxWinRate =
      typeof body.maxWinRate === 'number' ? body.maxWinRate : undefined;
    const minCurrentValue =
      typeof body.minCurrentValue === 'number'
        ? body.minCurrentValue
        : undefined;
    const maxCurrentValue =
      typeof body.maxCurrentValue === 'number'
        ? body.maxCurrentValue
        : undefined;

    const minTotalPositions =
      typeof body.minTotalPositions === 'number'
        ? body.minTotalPositions
        : undefined;
    const maxTotalPositions =
      typeof body.maxTotalPositions === 'number'
        ? body.maxTotalPositions
        : undefined;

    return {
      searchQuery,
      trader_id,
      sortColumn,
      sortDirection,
      favoriteTraderIds,
      getGlobalRange,
      minPnL,
      maxPnL,
      minActivePositions,
      maxActivePositions,
      minWinAmount,
      maxWinAmount,
      minLossAmount,
      maxLossAmount,
      minWinRate,
      maxWinRate,
      minCurrentValue,
      maxCurrentValue,
      minTotalPositions,
      maxTotalPositions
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

    // Base query conditions
    const conditions = [];
    if (params.trader_id) {
      conditions.push('trader = {trader_id:String}');
      queryParams.trader_id = params.trader_id;
    }
    if (params.searchQuery) {
      conditions.push(
        '(trader_name ILIKE {search_pattern:String} OR trader ILIKE {search_pattern:String})'
      );
      queryParams.search_pattern = `%${params.searchQuery}%`;
    }
    if (params.minPnL !== undefined) {
      conditions.push('overall_gain >= {minPnL:Float64}');
      queryParams.minPnL = params.minPnL;
    }
    if (params.maxPnL !== undefined) {
      conditions.push('overall_gain <= {maxPnL:Float64}');
      queryParams.maxPnL = params.maxPnL;
    }
    if (params.minActivePositions !== undefined) {
      conditions.push('active_positions >= {minActivePositions:Int32}');
      queryParams.minActivePositions = params.minActivePositions;
    }
    if (params.maxActivePositions !== undefined) {
      conditions.push('active_positions <= {maxActivePositions:Int32}');
      queryParams.maxActivePositions = params.maxActivePositions;
    }
    if (params.minWinAmount !== undefined) {
      conditions.push('win_amount >= {minWinAmount:Float64}');
      queryParams.minWinAmount = params.minWinAmount;
    }
    if (params.maxWinAmount !== undefined) {
      conditions.push('win_amount <= {maxWinAmount:Float64}');
      queryParams.maxWinAmount = params.maxWinAmount;
    }
    if (params.minLossAmount !== undefined) {
      conditions.push('loss_amount >= {minLossAmount:Float64}');
      queryParams.minLossAmount = params.minLossAmount;
    }
    if (params.maxLossAmount !== undefined) {
      conditions.push('loss_amount <= {maxLossAmount:Float64}');
      queryParams.maxLossAmount = params.maxLossAmount;
    }
    if (params.minWinRate !== undefined) {
      conditions.push('win_rate * 100 >= {minWinRate:Float64}');
      queryParams.minWinRate = params.minWinRate;
    }
    if (params.maxWinRate !== undefined) {
      conditions.push('win_rate * 100 <= {maxWinRate:Float64}');
      queryParams.maxWinRate = params.maxWinRate;
    }
    if (params.minCurrentValue !== undefined) {
      conditions.push('total_current_value >= {minCurrentValue:Float64}');
      queryParams.minCurrentValue = params.minCurrentValue;
    }
    if (params.maxCurrentValue !== undefined) {
      conditions.push('total_current_value <= {maxCurrentValue:Float64}');
      queryParams.maxCurrentValue = params.maxCurrentValue;
    }
    if (params.minTotalPositions !== undefined) {
      conditions.push('total_positions >= {minTotalPositions:Int32}');
      queryParams.minTotalPositions = params.minTotalPositions;
    }
    if (params.maxTotalPositions !== undefined) {
      conditions.push('total_positions <= {maxTotalPositions:Int32}');
      queryParams.maxTotalPositions = params.maxTotalPositions;
    }

    // Build the WHERE clause
    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    query = `
      SELECT *
      FROM polymarket_trader_leaderboard
      ${whereClause}
      ORDER BY ${dbColumn} ${params.sortDirection}
      LIMIT 10000
    `;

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
