import { Pool } from 'pg';

const postgresUrl = process.env.POSTGRES_URL
  ? process.env.POSTGRES_URL.replace('?sslmode=require&supa=base-pooler.x', '')
  : (() => {
      throw new Error('POSTGRES_URL is not defined');
    })();

const pool = new Pool({ connectionString: postgresUrl });

export async function POST(request: Request) {
  const { query } = await request.json();
  console.log('Received query:', query); // Add this line

  const client = await pool.connect();
  try {
    const sqlQuery = `
      SELECT id as event_id, event_title, event_slug
      FROM markets
      WHERE event_title ILIKE $1
      LIMIT 10
    `;

    console.log('Executing SQL query:', sqlQuery);
    console.log('With parameter:', `%${query}%`);
    const result = await client.query(sqlQuery, [`%${query}%`]);
    const markets = result.rows;

    console.log('Query results:', markets);
    return Response.json({ data: markets });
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
