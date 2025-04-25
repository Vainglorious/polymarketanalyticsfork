import { NextResponse } from 'next/server';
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

export async function POST(request: Request) {
  try {
    const { trader_id, tag, sortColumn, sortDirection } = await request.json();

    // Check if we're querying by trader or by tag
    if (trader_id && typeof trader_id === 'string') {
      // Updated functionality - get tag performance for a trader using the new view

      // Validate and set default sorting
      let orderByClause = 'ORDER BY overall_gain DESC'; // Default sort
      if (
        sortColumn &&
        allowedSortColumns.includes(sortColumn) &&
        (sortDirection === 'ASC' || sortDirection === 'DESC')
      ) {
        // Use toString() to prevent injection issues with template literals
        orderByClause = `ORDER BY ${sortColumn.toString()} ${sortDirection.toString()}`;
      }

      const query = `
        SELECT 
          tag
          , total_positions
          , active_positions
          , event_ct
          , win_count
          , win_rate
          , win_amount
          , loss_amount
          , total_current_value
          , overall_gain
        FROM polymarket_tags_leaderboard_trader_v(trader_id={trader_id:String})
        ${orderByClause}
      `;

      const result = await clickhouseClient.query({
        query,
        query_params: { trader_id },
        format: 'JSONEachRow'
      });

      const data = await result.json();

      return NextResponse.json({
        data,
        success: true
      });
    } else if (tag && typeof tag === 'string') {
      // Updated functionality - get traders performance for a tag using new view

      // Validate and set default sorting
      let orderByClause = 'ORDER BY overall_gain DESC'; // Default sort
      if (
        sortColumn &&
        allowedSortColumns.includes(sortColumn) &&
        (sortDirection === 'ASC' || sortDirection === 'DESC')
      ) {
        // Use toString() to prevent injection issues with template literals
        orderByClause = `ORDER BY ${sortColumn.toString()} ${sortDirection.toString()}`;
      } else if (sortColumn || sortDirection) {
        console.warn(
          'Invalid sort parameters received:',
          sortColumn,
          sortDirection,
          'Falling back to default sort.'
        );
      }

      const query = `
        SELECT 
          rank
          , trader
          , trader_name
          , total_positions
          , active_positions
          , event_ct
          , win_count
          , win_rate
          , win_amount
          , loss_amount
          , total_current_value
          , overall_gain
        FROM polymarket_trader_leaderboard_tag_v(tag={tag:String})
        ${orderByClause}
        LIMIT 1000
      `;

      const result = await clickhouseClient.query({
        query,
        query_params: { tag },
        format: 'JSONEachRow'
      });

      const data = await result.json();

      return NextResponse.json({
        data,
        success: true
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error:
            'Invalid or missing parameters. Either trader_id or tag is required.'
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error fetching trader tag performance:', error);
    return NextResponse.json(
      {
        data: [],
        error: 'An error occurred while fetching trader tag performance data',
        success: false
      },
      { status: 500 }
    );
  }
}
