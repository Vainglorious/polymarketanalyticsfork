import { NextResponse } from 'next/server';
import { clickhouseClient } from "@/lib/clickhouse";

export async function POST(request: Request) {
  try {
    const {
      searchQuery,
      trader_id,
      sortColumn = 'overall_gain',
      sortDirection = 'DESC'
    } = await request.json().catch(() => ({}));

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
    
    // Sanitize inputs to prevent SQL injection
    const sanitizedTraderId = trader_id?.replace(/['"\\]/g, '');
    const sanitizedSearchQuery = searchQuery?.replace(/['"\\]/g, '');
    const sanitizedSortDirection = sortDirection === 'DESC' ? 'DESC' : 'ASC';

    const query = `
        SELECT *
        FROM polymarket_trader_leaderboard
        ${
          sanitizedTraderId
            ? `WHERE trader = '${sanitizedTraderId}'`
            : sanitizedSearchQuery
              ? `WHERE trader_name ILIKE '%${sanitizedSearchQuery}%'`
              : ''
        }
      ORDER BY ${dbColumn} ${sanitizedSortDirection}
      LIMIT 1000
    `;

    const result = await clickhouseClient.query({
      query,
      format: 'JSONEachRow'
    });

    const trader_pnl_data = await result.json();

    // Add trader field if it doesn't exist (needed for favorites matching)
    const enrichedData = trader_pnl_data.map((item: any) => ({
      ...item,
      trader: item.trader || item.trader_id // Ensure trader field exists
    }));

    // Ensure we always return an array, even if empty
    if (!Array.isArray(enrichedData)) {
      return NextResponse.json({ data: [] });
    }

    return NextResponse.json({ 
      data: enrichedData,
      success: true 
    });

  } catch (error) {
    console.error('Error running query:', error);
    // Return empty array with error to maintain consistent response structure
    return NextResponse.json({ 
      data: [],
      error: 'An error occurred while fetching data',
      success: false 
    }, { 
      status: 500 
    });
  }
}
