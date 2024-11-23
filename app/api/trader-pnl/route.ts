import { Pool } from 'pg';

const postgresUrl = process.env.POSTGRES_URL
  ? process.env.POSTGRES_URL.replace('?sslmode=require&supa=base-pooler.x', '')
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
      FROM all_trader_pnl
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
