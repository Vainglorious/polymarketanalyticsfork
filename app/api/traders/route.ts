import { Pool } from 'pg';

const postgresUrl = process.env.POSTGRES_URL
  ? process.env.POSTGRES_URL.replace('?sslmode=require&supa=base-pooler.x', '')
  : (() => {
      throw new Error('POSTGRES_URL is not defined');
    })();

const pool = new Pool({ connectionString: postgresUrl });

export async function POST(request: Request) {
  const { query } = await request.json();
  const client = await pool.connect();
  try {
    const sqlQuery = `
      SELECT trader_id, trader_name 
      FROM traders_all 
      WHERE trader_name ILIKE $1
      LIMIT 10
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
