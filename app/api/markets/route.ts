import { Pool } from 'pg';

const postgresUrl = process.env.HYDRA_POSTGRES_URL
  ? process.env.HYDRA_POSTGRES_URL
  : (() => {
      throw new Error('POSTGRES_URL is not defined');
    })();

const pool = new Pool({ connectionString: postgresUrl });

export async function POST(request: Request) {
  const { query, eventId } = await request.json();

  const client = await pool.connect();
  try {
    let sqlQuery;
    let params;

    if (eventId) {
      // Fetch event details by event ID
      sqlQuery = `
        SELECT event_id, event_title, event_slug
        FROM polymarket_markets
        WHERE event_id = $1
      `;
      params = [eventId];
    } else {
      // Fetch events by title query
      sqlQuery = `
        SELECT distinct event_id, event_title, event_slug
        FROM polymarket_markets
        WHERE event_title ILIKE $1
        ORDER BY event_title ASC
        LIMIT 100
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
