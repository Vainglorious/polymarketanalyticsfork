import { NextResponse } from 'next/server';
import { clickhouseClient } from "@/lib/clickhouse";

export async function POST(request: Request) {
  try {
    const {
      searchQuery,
      trader_id,
      sortColumn = 'overall_gain',
      sortDirection = 'DESC'
    } = await request.json();

    // Map frontend column IDs to database column names if needed
    const columnMap: { [key: string]: string } = {
      rank: 'rank',
      trader_name: 'trader_name',
      total_positions: 'total_positions',
      active_positions: 'active_positions',
      total_current_value: 'total_current_value',
      overall_gain: 'overall_gain'
    };

    const dbColumn = columnMap[sortColumn] || 'overall_gain';

    const query = `
        SELECT *
        FROM polymarket_trader_leaderboard
        ${
          trader_id
            ? `WHERE trader = '${trader_id}'`
            : searchQuery
              ? `WHERE trader_name ILIKE '%${searchQuery}%'`
              : ''
        }
      ORDER BY ${dbColumn} ${sortDirection}
      LIMIT 1000
    `;

    const result = await clickhouseClient.query({
      query,
      format: 'JSONEachRow'
    });

    const trader_pnl_data = await result.json();

    return NextResponse.json({ data: trader_pnl_data });
  } catch (error) {
    console.error('Error running query:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
