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
    const { searchTerm } = await request.json();

    const query = `
      select 
        trader_id trader
        , trader_name
        , count(1) total_positions
        , sum(case when current_shares >= 1 then 1 else 0 end) active_positions
        , sum(current_value) total_current_value
        , sum(overall_gain_usd) overall_gain
      from polymarket_trader_pnl_current_v
      where overall_gain_usd is not null
      group by 1,2
      order by sum(overall_gain_usd) desc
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
