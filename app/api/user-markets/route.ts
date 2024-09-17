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
    const { event_id, trader_name } = await request.json();

    let query = 'SELECT * FROM trader_positions';
    let params = [];

    if (event_id === '903193') {
      query = 'SELECT * FROM trader_positions_election';
    } else if (event_id) {
      query += ' WHERE event_id = $1';
      params.push(event_id);
    } else if (trader_name) {
      query += ' WHERE trader_name = $1';
      params.push(trader_name);
    }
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
