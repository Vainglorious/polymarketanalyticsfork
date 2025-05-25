import { clickhouseClient } from '@/lib/clickhouse';

interface PriceData {
  event_id: string;
  token_id: string;
  slug: string;
  market: string;
  sub_market: string;
  outcome: string;
  latest_price: number;
  pct_change_24h: number;
  enddate: string;
  icon: string;
  event_icon: string;
  status: boolean;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { event_id } = body;

    const sqlQuery = `
      SELECT 
        m.token_id token_id,
        e.event_id event_id,
        m.icon icon,
        e.icon event_icon,
        e.slug,
        e.title market,
        m.groupitemtitle sub_market,
        m.outcome,
        m.outcome_price AS latest_price,
        (m.one_day_price_change / (m.outcome_price - m.one_day_price_change)) * 100 AS pct_change_24h,
        toDate(e.enddate) enddate,
        not(m.closed) AS status
      FROM polymarket_markets_active m
      INNER JOIN polymarket_events e 
          ON m.event_id = e.event_id
      ${event_id ? `WHERE e.event_id = '${event_id}'` : ''}
      ORDER BY pct_change_24h desc
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rawPrices = await result.json();
    const prices = rawPrices as PriceData[];

    return Response.json({ data: prices });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
