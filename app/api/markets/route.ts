import { Pool } from 'pg';

const postgresUrl = process.env.POSTGRES_URL
  ? process.env.POSTGRES_URL.replace('?sslmode=require&supa=base-pooler.x', '')
  : (() => {
      throw new Error('POSTGRES_URL is not defined');
    })();

const pool = new Pool({ connectionString: postgresUrl });

export async function POST(request: Request) {
  const { query, eventId } = await request.json();
  console.log('Received query:', query, 'Event ID:', eventId); // Add this line

  const client = await pool.connect();
  try {
    let sqlQuery;
    let params;

    if (eventId) {
      // Fetch event details by event ID
      sqlQuery = `
        SELECT event_id, event_title, event_slug
        FROM markets
        WHERE event_id = $1
      `;
      params = [eventId];
    } else {
      // Fetch events by title query
      sqlQuery = `
        SELECT distinct event_id, event_title, event_slug
        FROM markets
        WHERE event_title ILIKE $1
        LIMIT 20
      `;
      params = [`%${query}%`];
    }

    const result = await client.query(sqlQuery, params);
    const markets = result.rows;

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
