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
    const query = `
      SELECT 
        trader,
        trader_name,
        overall_gain_usd,
        total_positions,
        active_positions,
        total_current_value
      FROM v_polymarket_pnl_leaderboard
    `;

    const result = await client.query(query);
    const trader_pnl_data = result.rows;

    return Response.json({ data: trader_pnl_data });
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
