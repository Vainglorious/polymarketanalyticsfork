import { Pool } from 'pg';

const postgresUrl = process.env.HYDRA_POSTGRES_URL
  ? process.env.HYDRA_POSTGRES_URL
  : (() => {
      throw new Error('POSTGRES_URL is not defined');
    })();

const pool = new Pool({ connectionString: postgresUrl });

export async function POST(request: Request) {
  const { query } = await request.json();
  const client = await pool.connect();
  try {
    const sqlQuery = `
      SELECT id trader_id, trader_name 
      FROM polymarket_traders
      WHERE trader_name ILIKE $1
      and trader_name not like 'Anon (%'
      ORDER BY trader_name ASC
      LIMIT 25
    `;

    const result = await client.query(sqlQuery, [`%${query}%`]);
    const traders = result.rows;

    return Response.json({ data: traders });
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
