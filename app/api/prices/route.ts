import { clickhouseClient } from '@/lib/clickhouse';

interface PriceData {
  event_id: string;
  token_id: string;
  slug: string;
  market: string;
  sub_market: string;
  outcome: string;
  latest_price: number;
  pct_change_1h: number;
  pct_change_24h: number;
  enddate: string;
  icon: string;
  event_icon: string;
  status?: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { event_id } = body;

    const sqlQuery = `
      SELECT 
        event_id,
        token_id,
        slug,
        market,
        sub_market,
        outcome,
        latest_price,
        pct_change_1h,
        pct_change_24h,
        enddate,
        icon,
        event_icon
      FROM polymarket_price_changes
      ${event_id ? `WHERE event_id = '${event_id}'` : ''}
      ORDER BY pct_change_24h desc
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rawPrices = await result.json();
    const prices = rawPrices.map((price: any) => {
      // Determine status based on enddate
      const endDate = new Date(price.enddate);
      const now = new Date();
      let status = 'Active';

      if (endDate < now) {
        status = 'Closed';
      } else if (endDate.getTime() - now.getTime() < 24 * 60 * 60 * 1000) {
        status = 'Ending Soon';
      }

      return {
        ...price,
        status
      };
    }) as PriceData[];

    return Response.json({ data: prices });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
