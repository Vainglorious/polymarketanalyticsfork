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
  tags: string[];
  icon: string;
  event_icon: string;
}

const parseTags = (tags: string | null): string[] => {
  if (!tags) return [];
  return tags
    .split(';')
    .map((tag) => tag.trim())
    .filter(Boolean);
};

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
        tags,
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
    const prices = rawPrices.map((price: any) => ({
      ...price,
      tags: parseTags(price.tags)
    })) as PriceData[];

    return Response.json({ data: prices });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
