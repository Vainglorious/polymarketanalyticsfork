import { NextRequest, NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export const revalidate = 3600; // 1 hour
// Helper to map frontend sort columns to backend DB columns
// Adjust these to your actual DB column names
const columnMapping: Record<string, string> = {
  overall_gain: 'overall_gain',
  active_positions: 'active_positions',
  total_wins: 'win_amount', // Assuming win_amount relates to total_wins in UI
  total_losses: 'loss_amount', // Assuming loss_amount relates to total_losses
  win_rate: 'win_rate',
  current_value: 'total_current_value',
  total_positions: 'total_positions',
  trader_name: 'trader_name',
  tag: 'tag',
  event_ct: 'event_ct',
  win_count: 'win_count',
  rank: 'rank'
  // Add other mappings as needed
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    // Helper to parse numbers safely
    const toFloat = (val: string | null) => val !== null ? parseFloat(val) : undefined;
    const toInt = (val: string | null) => val !== null ? parseInt(val, 10) : undefined;

    const trader_id = searchParams.get('trader_id') ?? undefined;
    const tag = searchParams.get('tag') ?? undefined;
    const getGlobalRange = searchParams.get('getGlobalRange') === 'true';
    const searchQuery = searchParams.get('searchQuery') ?? undefined;
    const sortColumn = searchParams.get('sortColumn') ?? undefined;
    const sortDirection = searchParams.get('sortDirection') ?? 'DESC';
    const includeFavoritesOnly = searchParams.get('includeFavoritesOnly') === 'true';
    const limit = toInt(searchParams.get('limit')) ?? 100;
    const offset = toInt(searchParams.get('offset')) ?? 0;

    // Arrays — passed as repeated params: ?favoriteTraderIds=a&favoriteTraderIds=b
    const favoriteTraderIds = searchParams.getAll('favoriteTraderIds');
    const selectedTraderTags = searchParams.getAll('selectedTraderTags');

    // Range filters
    const minPnL = toFloat(searchParams.get('minPnL'));
    const maxPnL = toFloat(searchParams.get('maxPnL'));
    const minActivePositions = toInt(searchParams.get('minActivePositions'));
    const maxActivePositions = toInt(searchParams.get('maxActivePositions'));
    const minWinAmount = toFloat(searchParams.get('minWinAmount'));
    const maxWinAmount = toFloat(searchParams.get('maxWinAmount'));
    const minLossAmount = toFloat(searchParams.get('minLossAmount'));
    const maxLossAmount = toFloat(searchParams.get('maxLossAmount'));
    const minWinRate = toFloat(searchParams.get('minWinRate'));
    const maxWinRate = toFloat(searchParams.get('maxWinRate'));
    const minCurrentValue = toFloat(searchParams.get('minCurrentValue'));
    const maxCurrentValue = toFloat(searchParams.get('maxCurrentValue'));
    const minTotalPositions = toInt(searchParams.get('minTotalPositions'));
    const maxTotalPositions = toInt(searchParams.get('maxTotalPositions'));

    const query_params: Record<string, any> = {};
    let sqlQuery = '';

    if (getGlobalRange === true) {
      const baseSelectMinMax = `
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
      `;
      const globalWinAmountCondition = 'win_amount < 2500000000';

      // Always use polymarket_trader_leaderboards and filter by the provided tag
      // The 'tag' variable comes from the request body (body.tag)
      sqlQuery = `
        ${baseSelectMinMax}
        FROM polymarket_trader_leaderboards
        WHERE tag = {tag_val:String} AND ${globalWinAmountCondition} 
      `;
      query_params['tag_val'] = tag; // 'tag' can be "Overall" or any specific tag

      const result = await clickhouseClient.query({
        query: sqlQuery,
        query_params: query_params,
        format: 'JSONEachRow'
      });
      const data = await result.json();
      const ranges = data && data.length > 0 ? data[0] : {};
      return NextResponse.json(ranges, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200' } });
    } else if (trader_id) {
      // Path for fetching all tag performances for a specific trader
      let whereClauses: string[] = ['trader = {trader_id_val:String}'];
      query_params['trader_id_val'] = trader_id;

      // If frontend also wants to filter by a specific tag for this trader (optional)
      if (
        tag &&
        tag !== 'Overall' &&
        typeof tag === 'string' &&
        tag.trim() !== ''
      ) {
        whereClauses.push('tag = {tag_filter_val:String}');
        query_params['tag_filter_val'] = tag;
      }

      const mappedSortColumn = (sortColumn ? columnMapping[sortColumn] : undefined) || 'overall_gain';
      const sortOrder = sortDirection.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
      const orderByString = `ORDER BY ${mappedSortColumn} ${sortOrder}`;

      // Columns needed by CategoryPerformanceColumns based on allowedSortColumns & UI screenshot
      const columnsToSelectForTraderTags = [
        'trader', // For context
        'trader_name', // For context
        'tag', // Essential for "Category"
        'total_positions',
        'active_positions',
        'event_ct', // "Markets"
        'win_count', // "Wins" (count)
        'win_rate',
        'win_amount', // "Gains" (currency amount)
        'loss_amount', // "Losses" (currency amount)
        'total_current_value', // "Current Value"
        'overall_gain', // "Overall PnL" for the tag
        'rank' // <<< Ensure rank is selected for the tag-specific view
      ];

      sqlQuery = `
        SELECT ${columnsToSelectForTraderTags.join(', ')}
        FROM polymarket_trader_leaderboards
        WHERE ${whereClauses.join(' AND ')}
        ${orderByString}
        LIMIT 10000 // Increased limit for traders with many tags, or make configurable
      `;

      const resultForData = await clickhouseClient.query({
        query: sqlQuery,
        query_params: query_params,
        format: 'JSONEachRow'
      });
      const tagPerformanceData = await resultForData.json();
      // Assuming totalCount is for pagination; for now, it's just the length of the returned set
      return NextResponse.json(
        { data: tagPerformanceData, totalCount: tagPerformanceData.length },
        { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200' } }
      );
    } else {
      // Path for general trader leaderboard (can be for "Overall" or a specific tag)
      const baseTable = 'polymarket_trader_leaderboards'; // Always use this table
      let whereClauses: string[] = [];

      // Columns for general leaderboard view, now always from polymarket_trader_leaderboards
      // Includes 'tag', 'event_ct', 'win_count' as they are expected in this table
      let columnsToSelect = [
        'l.trader',
        'l.trader_name',
        'l.tag',
        'l.overall_gain',
        'l.active_positions',
        'l.win_amount',
        'l.loss_amount',
        'l.win_rate',
        'l.total_current_value',
        'l.total_positions',
        'l.event_ct',
        'l.win_count',
        'l.rank',
        'l.tags as trader_tags' // this is a join fix?
      ];
      columnsToSelect = [...new Set(columnsToSelect)]; // Ensure unique columns

      // Filter by the provided tag (e.g., "Overall", "Sports")
      // The 'tag' variable comes from the request body (body.tag)
      whereClauses.push('tag = {tag_val:String}');
      query_params['tag_val'] = tag;

      // If includeFavoritesOnly is true and we have favoriteTraderIds, filter by those IDs
      if (
        includeFavoritesOnly &&
        favoriteTraderIds &&
        Array.isArray(favoriteTraderIds) &&
        favoriteTraderIds.length > 0
      ) {
        whereClauses.push(`l.trader IN ({favorites:Array(String)})`);
        query_params['favorites'] = favoriteTraderIds;
      }

      if (searchQuery) {
        whereClauses.push(
          '(ilike(trader_name, {search_val:String}) OR ilike(trader, {search_val:String}))'
        );
        query_params['search_val'] = `%${searchQuery}%`;
      }

      // Add filter for trader tags if provided
      if (
        selectedTraderTags &&
        Array.isArray(selectedTraderTags) &&
        selectedTraderTags.length > 0
      ) {
        // Create an array of conditions for each tag
        const tagConditions = selectedTraderTags.map((_, index) => {
          return `position(l.tags, {trader_tag_${index}:String}) > 0`;
        });

        // Add each tag to the query parameters
        selectedTraderTags.forEach((tag, index) => {
          query_params[`trader_tag_${index}`] = tag;
        });

        // Join the conditions with OR to find traders that have at least one of the selected tags
        whereClauses.push(`(${tagConditions.join(' OR ')})`);
      }

      // Add range filters
      if (minPnL !== undefined) {
        whereClauses.push('overall_gain >= {minPnL_val:Float64}');
        query_params['minPnL_val'] = minPnL;
      }
      if (maxPnL !== undefined) {
        whereClauses.push('overall_gain <= {maxPnL_val:Float64}');
        query_params['maxPnL_val'] = maxPnL;
      }
      if (minActivePositions !== undefined) {
        whereClauses.push('active_positions >= {minActivePositions_val:Int64}');
        query_params['minActivePositions_val'] = minActivePositions;
      }
      if (maxActivePositions !== undefined) {
        whereClauses.push('active_positions <= {maxActivePositions_val:Int64}');
        query_params['maxActivePositions_val'] = maxActivePositions;
      }
      if (minWinAmount !== undefined) {
        whereClauses.push('win_amount >= {minWinAmount_val:Float64}');
        query_params['minWinAmount_val'] = minWinAmount;
      }
      if (maxWinAmount !== undefined) {
        whereClauses.push('win_amount <= {maxWinAmount_val:Float64}');
        query_params['maxWinAmount_val'] = maxWinAmount;
      }
      if (minLossAmount !== undefined) {
        whereClauses.push('loss_amount >= {minLossAmount_val:Float64}');
        query_params['minLossAmount_val'] = minLossAmount;
      }
      if (maxLossAmount !== undefined) {
        whereClauses.push('loss_amount <= {maxLossAmount_val:Float64}');
        query_params['maxLossAmount_val'] = maxLossAmount;
      }
      if (minWinRate !== undefined) {
        whereClauses.push('(win_rate * 100) >= {minWinRate_val:Float64}');
        query_params['minWinRate_val'] = minWinRate;
      }
      if (maxWinRate !== undefined) {
        whereClauses.push('(win_rate * 100) <= {maxWinRate_val:Float64}');
        query_params['maxWinRate_val'] = maxWinRate;
      }
      if (minCurrentValue !== undefined) {
        whereClauses.push(
          'total_current_value >= {minCurrentValue_val:Float64}'
        );
        query_params['minCurrentValue_val'] = minCurrentValue;
      }
      if (maxCurrentValue !== undefined) {
        whereClauses.push(
          'total_current_value <= {maxCurrentValue_val:Float64}'
        );
        query_params['maxCurrentValue_val'] = maxCurrentValue;
      }
      if (minTotalPositions !== undefined) {
        whereClauses.push('total_positions >= {minTotalPositions_val:Int64}');
        query_params['minTotalPositions_val'] = minTotalPositions;
      }
      if (maxTotalPositions !== undefined) {
        whereClauses.push('total_positions <= {maxTotalPositions_val:Int64}');
        query_params['maxTotalPositions_val'] = maxTotalPositions;
      }

      // This condition was applied in original code; ensure its applicability to both tables
      whereClauses.push('win_amount < 2500000000');

      const whereString =
        whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

        const mappedSortColumn = (sortColumn ? columnMapping[sortColumn] : undefined) || 'overall_gain';
        const sortOrder = sortDirection.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
      // Adjust sort column to use alias if necessary, e.g., l.overall_gain
      const orderByString = `ORDER BY l.${mappedSortColumn} ${sortOrder}`;

      // No longer need to conditionally filter columns, as we always use polymarket_trader_leaderboards
      // and expect it to have all necessary columns for any tag including "Overall".

      // If we're filtering by favorites only, don't apply a limit (or use a very high one)
      // Otherwise, use the limit from the request or default
      const limitClause =
        includeFavoritesOnly &&
        favoriteTraderIds &&
        favoriteTraderIds.length > 0
          ? '' // No limit when fetching favorites
          : `LIMIT ${limit} OFFSET ${offset}`;

      sqlQuery = `
        SELECT ${columnsToSelect.join(', ')}
        FROM ${baseTable} l
        ${whereString}
        ${orderByString}
        ${limitClause}
      `;

      // Count query for pagination
      const countQuery = `
        SELECT count(*) as total
        FROM ${baseTable} l
        ${whereString}
      `;

      const [countResult, resultForData] = await Promise.all([
        clickhouseClient.query({
          query: countQuery,
          query_params: query_params,
          format: 'JSONEachRow'
        }),
        clickhouseClient.query({
          query: sqlQuery,
          query_params: query_params,
          format: 'JSONEachRow'
        }),
      ]);

      const countRaw: any[] = await countResult.json();
      const total = Number(countRaw[0]?.total || 0);
      const traders = await resultForData.json();

      return NextResponse.json(
        { data: traders,
          totalCount: total,
          page: Math.floor(offset / limit) + 1,
          pageSize: limit,
          totalPages: Math.ceil(total / limit) },
        { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200' } }
      );
    }
  } catch (error) {
    console.error('API Error in traders-tag-performance:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      {
        error: 'Failed to fetch data from traders-tag-performance',
        details: errorMessage
      },
      { status: 500 }
    );
  }
}
