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
    const { trader } = await request.json();

    let query = 'SELECT * FROM trader_positions';
    query += ` WHERE trader_name = '${trader}'`;

    const result = await client.query(query);
    const user_trades = result.rows;

    return Response.json({ data: user_trades });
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
