import { createClient } from '@clickhouse/client';

const clickhouseUrl = process.env.CLICKHOUSE_URL
  ? process.env.CLICKHOUSE_URL
  : (() => {
      throw new Error('CLICKHOUSE_URL is not defined');
    })();

const client = createClient({
  url: clickhouseUrl,
  username: process.env.CLICKHOUSE_USER,
  password: process.env.CLICKHOUSE_PASSWORD,
  database: process.env.CLICKHOUSE_DB
});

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

    const result = await client.query({
      query,
      format: 'JSONEachRow'
    });

    const trader_pnl_data = await result.json();

    return Response.json({ data: trader_pnl_data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
