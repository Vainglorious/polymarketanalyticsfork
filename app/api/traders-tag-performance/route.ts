import { NextRequest, NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

// Define allowed sort columns to prevent SQL injection
const allowedSortColumns = [
  'rank',
  'trader_name',
  'tag',
  'total_positions',
  'active_positions',
  'event_ct',
  'win_count',
  'win_rate',
  'win_amount',
  'loss_amount',
  'total_current_value',
  'overall_gain'
];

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      trader_id, // Specifically for fetching all tags for one trader
      tag, // For general leaderboard, possibly filtered by a specific tag name
      getGlobalRange,
      searchQuery,
      sortColumn,
      sortDirection = 'DESC', // Default to DESC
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
      // favoriteTraderIds, // favoriteTraderIds are available if needed for highlighting (not used in SQL filtering here)
      // limit = 100, // Default limit for data fetching
      // offset = 0,  // Default offset for data fetching
    } = body;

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
      // This condition might be a global rule, adjust if it's tag-specific or not needed for all tags.
      const globalWinAmountCondition = 'win_amount < 25000000';

      if (tag && tag !== 'Overall') {
        sqlQuery = `
          ${baseSelectMinMax}
          FROM polymarket_trader_leaderboard_tag
          WHERE tag = {tag_val:String} AND ${globalWinAmountCondition} 
        `;
        query_params['tag_val'] = tag;
      } else {
        // "Overall"
        sqlQuery = `
          ${baseSelectMinMax}
          FROM polymarket_trader_leaderboard 
          WHERE ${globalWinAmountCondition} 
        `;
      }

      const result = await clickhouseClient.query({
        query: sqlQuery,
        query_params: query_params,
        format: 'JSONEachRow'
      });
      const data = await result.json();
      const ranges = data && data.length > 0 ? data[0] : {};
      return NextResponse.json(ranges);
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

      const mappedSortColumn = columnMapping[sortColumn] || 'overall_gain';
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
        FROM polymarket_trader_leaderboard_tag // Always use this table for this use case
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
      return NextResponse.json({
        data: tagPerformanceData,
        totalCount: tagPerformanceData.length
      });
    } else {
      // Path for general trader leaderboard (can be for "Overall" or a specific tag)
      let baseTable: string;
      let whereClauses: string[] = [];
      // Base columns for general leaderboard view
      let columnsToSelect = [
        'trader',
        'trader_name',
        'overall_gain',
        'active_positions',
        'win_amount',
        'loss_amount',
        'win_rate',
        'total_current_value',
        'total_positions',
        'rank' // Rank is typical for overall leaderboards
      ];

      if (tag && tag !== 'Overall') {
        // Viewing leaderboard for a specific tag
        baseTable = 'polymarket_trader_leaderboard_tag';
        whereClauses.push('tag = {tag_val:String}');
        query_params['tag_val'] = tag;
        // Add tag-specific columns if querying the tag table
        columnsToSelect = Array.from(
          new Set([
            ...columnsToSelect,
            ...[
              'tag', // Essential as we are filtering by it / displaying it
              'event_ct',
              'win_count'
              // 'rank' might be different or not present in _tag table in the same meaning
            ]
          ])
        );
        // Ensure 'rank' is appropriate here or handle its potential absence from _tag table if it's only in the main one
      } else {
        // Viewing "Overall" leaderboard
        baseTable = 'polymarket_trader_leaderboard';
        // `columnsToSelect` remains as defined for the general leaderboard (no 'tag', 'event_ct', 'win_count' unless they exist in main table)
      }

      if (searchQuery) {
        whereClauses.push(
          '(ilike(trader_name, {search_val:String}) OR ilike(trader, {search_val:String}))'
        );
        query_params['search_val'] = `%${searchQuery}%`;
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
      whereClauses.push('win_amount < 25000000');

      const whereString =
        whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

      const mappedSortColumn =
        columnMapping[sortColumn] ||
        (baseTable === 'polymarket_trader_leaderboard_tag'
          ? 'overall_gain'
          : 'rank');
      const sortOrder = sortDirection.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
      const orderByString = `ORDER BY ${mappedSortColumn} ${sortOrder}`;

      // Ensure columns are unique and appropriate for the table
      columnsToSelect = [...new Set(columnsToSelect)];
      if (
        baseTable === 'polymarket_trader_leaderboard' &&
        columnsToSelect.includes('event_ct')
      ) {
        // Remove columns not in main leaderboard if they were accidentally added
        columnsToSelect = columnsToSelect.filter(
          (col) =>
            !['event_ct', 'win_count', 'tag'].includes(col) || col === 'rank'
        );
      }

      sqlQuery = `
        SELECT ${columnsToSelect.join(', ')}
        FROM ${baseTable}
        ${whereString}
        ${orderByString}
        LIMIT 1000 -- Example fixed limit, consider making this dynamic via request body
      `;

      const resultForData = await clickhouseClient.query({
        query: sqlQuery,
        query_params: query_params,
        format: 'JSONEachRow'
      });
      const traders = await resultForData.json();

      // If you implement actual pagination, use the count from countQuery.
      // For now, using length of potentially limited result.
      const totalCount = traders.length; // This is not true total if limit is applied and less than actual total

      return NextResponse.json({ data: traders, totalCount });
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
