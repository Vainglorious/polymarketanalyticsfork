import { clickhouseClient } from '@/lib/clickhouse';

interface Performer {
  trader_id: string;
  trader_name: string;
  overall_gain_usd: number;
  performance_rank: number;
  performance_type: 'winner' | 'loser';
}

export async function POST(request: Request) {
  try {
    const { event_id } = await request.json();

    if (!event_id) {
      return Response.json({ error: 'event_id is required' }, { status: 400 });
    }

    const sqlQuery = `
      SELECT
        trader_id,
        trader_name,
        overall_gain_usd,
        performance_rank,
        performance_type
      FROM polymarket_event_top_bottom_performers
      WHERE event_id = '${event_id}'
      ORDER BY performance_rank ASC
      LIMIT 20 -- Fetch top 10 winners and top 10 losers
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as Performer[];

    const winners = data
      .filter((p) => p.performance_type === 'winner')
      .map((p) => ({
        trader: p.trader_name,
        value: p.overall_gain_usd,
        trader_id: p.trader_id
      }))
      .slice(0, 10);

    const losers = data
      .filter((p) => p.performance_type === 'loser')
      .map((p) => ({
        trader: p.trader_name,
        value: Math.abs(p.overall_gain_usd),
        trader_id: p.trader_id
      }))
      .slice(0, 10);

    return Response.json({ data: { winners, losers } });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
