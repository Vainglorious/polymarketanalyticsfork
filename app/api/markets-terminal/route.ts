import { clickhouseClient } from '@/lib/clickhouse';

interface MarketTerminalData {
  token_id: string;
  event_id: string;
  icon: string;
  event_icon: string;
  slug: string;
  market: string;
  sub_market: string;
  outcome: string;
  status: boolean;
  latest_price: number;
  pct_change_24h: number;
  enddate: string;
  startdate: string;
  tags: string[];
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
        token_id,
        event_id,
        icon,
        event_icon,
        slug,
        market,
        sub_market,
        outcome,
        status,
        latest_price,
        pct_change_24h,
        enddate,
        startdate,
        tags
      FROM polymarket_price_changes
      ${event_id ? `WHERE event_id = '${event_id}'` : ''}
      ORDER BY pct_change_24h desc
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rawData = await result.json();
    const data = rawData.map((item: any) => ({
      ...item,
      tags: parseTags(item.tags),
      startdate: new Date(item.startdate).toISOString().split('T')[0],
      enddate: new Date(item.enddate).toISOString().split('T')[0]
    })) as MarketTerminalData[];

    return Response.json({ data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
