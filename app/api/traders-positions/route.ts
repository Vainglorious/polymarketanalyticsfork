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
    const { trader_id } = await request.json();

    const query = `
      SELECT *
      FROM v_polymarket_trader_positions
      WHERE lower(trader) = lower($1)
    `;
    const params = [trader_id];
    const result = await client.query(query, params);
    const data = result.rows;
    const trader_name = data.length > 0 ? data[0].trader_name : 'Unknown';

    return Response.json({ data, trader_name });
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
