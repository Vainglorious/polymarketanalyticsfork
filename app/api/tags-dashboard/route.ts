import { createClient } from '@clickhouse/client';

const clickhouseUrl = process.env.CLICKHOUSE_URL
  ? process.env.CLICKHOUSE_URL
  : (() => {
      throw new Error('CLICKHOUSE_URL is not defined');
    })();

const client = createClient({
  url: clickhouseUrl,
  username: process.env.CLICKHOUSE_USER,
  password: process.env.CLICKHOUSE_PASSWORD,
  database: process.env.CLICKHOUSE_DB
});

export async function POST() {
  try {
    const sqlQuery = `
      WITH 
      splitTags AS (
          SELECT 
              event_id, 
              volume, 
              splitByChar(';', tags) AS tag_list
          FROM 
              polymarket_events
          WHERE 
              tags LIKE '%;%' 
      ),
      exploaded as (
      SELECT 
          event_id,
          volume,
          tag
      FROM 
          splitTags 
      ARRAY JOIN tag_list AS tag
      )
      select trim(tag) tag, count(distinct event_id) market_count, sum(volume) total_volume
      from exploaded
      where trim(tag) != 'All'
      group by 1
      order by 3 desc
    `;

    const result = await client.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = await result.json();

    return Response.json({ data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
