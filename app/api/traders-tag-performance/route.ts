import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export async function POST(request: Request) {
  try {
    const { trader_id } = await request.json();

    // Validate that trader_id is provided and in correct format
    if (!trader_id || typeof trader_id !== 'string') {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid or missing trader_id parameter'
        },
        { status: 400 }
      );
    }

    // Query the trader tag performance data from ClickHouse with specific columns
    const query = `
      SELECT 
        rank
        , tag
        , trader
        , total_positions
        , active_positions
        , win_rate
        , win_amount
        , loss_amount
        , total_current_value
        , overall_gain
      FROM polymarket_trader_leaderboard_tags 
      WHERE trader = {trader_id:String}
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
