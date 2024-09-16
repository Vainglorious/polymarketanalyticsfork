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
    const { event_title, trader_name } = await request.json();

    let query = 'SELECT * FROM trader_positions';
    let params = [];

    if (event_title) {
      query += ' WHERE event_title = $1';
      params.push(event_title);
    } else if (trader_name) {
      query += ' WHERE trader_name = $1';
      params.push(trader_name);
    }

    console.log(query);
    console.log(params);
    const result = await client.query(query, params);
    const market_data = result.rows;

    return Response.json({ data: market_data });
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
