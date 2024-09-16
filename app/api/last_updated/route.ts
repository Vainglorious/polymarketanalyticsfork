import { Pool } from 'pg';

const postgresUrl = process.env.POSTGRES_URL
  ? process.env.POSTGRES_URL.replace('?sslmode=require&supa=base-pooler.x', '')
  : (() => {
      throw new Error('POSTGRES_URL is not defined');
    })();

const pool = new Pool({ connectionString: postgresUrl });

export async function GET() {
  const client = await pool.connect();
  try {
    const sqlQuery = `
      SELECT max(created_at) as last_updated_dttm
      FROM markets
    `;

    const result = await client.query(sqlQuery);
    const lastUpdated = result.rows[0].last_updated_dttm;

    return Response.json({ data: lastUpdated });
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
