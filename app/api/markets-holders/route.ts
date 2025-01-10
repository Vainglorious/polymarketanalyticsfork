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

interface MarketHolder {
  event_id: string;
  event_title: string;
  question: string;
  total_current_shares: string;
  total_traders: number;
  trader?: string;
  trader_name?: string;
  holder_shares?: string;
  rank?: number;
}

export async function POST(request: Request) {
  try {
    const { event_id } = await request.json();

    // Query to get totals and top holders in one go
    const sqlQuery = `
      WITH total_stats AS (
        SELECT 
          event_id,
          event_title,
          question,
          sum(current_shares) as total_current_shares,
          count(DISTINCT trader_id) as total_traders
        FROM polymarket_trader_pnl_current_v
        WHERE current_shares > 0
        AND event_id = '${event_id}'
        GROUP BY event_id, event_title, question
      ),
      holder_stats AS (
        SELECT 
          event_id,
          event_title,
          question,
          trader_id,
          trader_name,
          sum(current_shares) as total_current_shares
        FROM polymarket_trader_pnl_current_v
        WHERE current_shares > 0
        AND event_id = '${event_id}'
        GROUP BY event_id, event_title, question, trader_id, trader_name
      ),
      ranked_holders AS (
        SELECT 
          *,
          ROW_NUMBER() OVER (PARTITION BY question ORDER BY total_current_shares DESC) as rank
        FROM holder_stats
      )
      SELECT 
        t.event_id,
        t.event_title,
        t.question,
        t.total_current_shares,
        t.total_traders,
        r.trader_id,
        r.trader_name,
        r.total_current_shares as holder_shares,
        r.rank
      FROM total_stats t
      LEFT JOIN ranked_holders r ON t.question = r.question
      WHERE r.rank <= 10
      ORDER BY t.question, r.rank
    `;

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rows = (await result.json()) as MarketHolder[];

    // Process and combine the data
    const processedData = Object.values(
      rows.reduce((acc: any, row: any) => {
        if (!acc[row.question]) {
          acc[row.question] = {
            question: row.question,
            event_title: row.event_title,
            total_shares: Number(row.total_current_shares),
            unique_traders: Number(row.total_traders),
            holders: []
          };
        }

        if (row.trader_id) {
          acc[row.question].holders.push({
            trader: row.trader_name,
            trader_id: row.trader_id,
            shares: Number(row.holder_shares),
            percentage:
              (Number(row.holder_shares) / Number(row.total_current_shares)) *
              100
          });
        }

        return acc;
      }, {})
    );

    return Response.json({ data: processedData });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
