import { Pool } from 'pg';

const postgresUrl = process.env.HYDRA_POSTGRES_URL
  ? process.env.HYDRA_POSTGRES_URL
  : (() => {
      throw new Error('POSTGRES_URL is not defined');
    })();

const pool = new Pool({ connectionString: postgresUrl });

export async function POST(request: Request) {
  const client = await pool.connect();
  try {
    const { event_id } = await request.json();

    // First query to get totals
    const totalQuery = `
      select event_id, event_title, question, sum(current_shares) total_current_shares, count(distinct trader) total_traders
      from v_polymarket_trader_positions
      where current_shares > 0
      and event_id = $1
      group by 1,2,3
    `;

    // Second query to get individual holder data
    const holdersQuery = `
      WITH RankedHolders AS (
        SELECT 
          event_id, 
          event_title, 
          question, 
          trader, 
          trader_name, 
          sum(current_shares) total_current_shares,
          ROW_NUMBER() OVER (PARTITION BY question ORDER BY sum(current_shares) DESC) as rank
        FROM v_polymarket_trader_positions
        WHERE current_shares > 0
        AND event_id = $1
        GROUP BY 1,2,3,4,5
      )
      SELECT * FROM RankedHolders 
      WHERE rank <= 10
    `;

    const [totalsResult, holdersResult] = await Promise.all([
      client.query(totalQuery, [event_id]),
      client.query(holdersQuery, [event_id])
    ]);

    // Process and combine the data
    const processedData = totalsResult.rows.map((totalRow) => {
      const relevantHolders = holdersResult.rows
        .filter((holder) => holder.question === totalRow.question)
        .map((holder) => ({
          trader: holder.trader_name,
          shares: Number(holder.total_current_shares),
          percentage:
            (Number(holder.total_current_shares) /
              Number(totalRow.total_current_shares)) *
            100
        }))
        .sort((a, b) => b.percentage - a.percentage)
        .slice(0, 5);

      return {
        question: totalRow.question,
        event_title: totalRow.event_title,
        total_shares: Number(totalRow.total_current_shares),
        unique_traders: Number(totalRow.total_traders),
        holders: relevantHolders
      };
    });

    return Response.json({ data: processedData });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
