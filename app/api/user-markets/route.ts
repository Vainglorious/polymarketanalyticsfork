import { Pool } from 'pg';
import { NextResponse } from 'next/server';

const postgresUrl = process.env.POSTGRES_URL
  ? process.env.POSTGRES_URL.replace('?sslmode=require&supa=base-pooler.x', '')
  : (() => {
      throw new Error('POSTGRES_URL is not defined');
    })();

const pool = new Pool({ connectionString: postgresUrl });

export async function POST(request: Request) {
  const client = await pool.connect();
  try {
    const { event_id, trader_id } = await request.json();

    let query = 'SELECT * FROM trader_positions';
    let params = [];

    if (event_id === '903193') {
      query = 'SELECT * FROM trader_positions_election';
    } else if (event_id === '903216') {
      query = 'SELECT * FROM trader_positions_popvote';
    } else if (event_id) {
      query += ' WHERE event_id = $1';
      params.push(event_id);
    } else if (trader_id) {
      query += ' WHERE trader = $1';
      params.push(trader_id);
    }

    const result = await client.query(query, params);
    const market_data = result.rows;

    // Fetch trader name if trader_id is provided
    let trader_name = null;
    if (trader_id) {
      const traderNameQuery =
        'SELECT DISTINCT trader_name FROM trader_positions WHERE trader = $1';
      const traderNameResult = await client.query(traderNameQuery, [trader_id]);
      trader_name = traderNameResult.rows[0]?.trader_name || 'Unknown';
    }

    // Use NextResponse instead of Response
    return NextResponse.json(
      { data: market_data, trader_name },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=59'
        }
      }
    );
  } catch (error) {
    console.error('Error running query:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
