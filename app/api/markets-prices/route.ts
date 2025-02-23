import { NextResponse } from 'next/server';
import { clickhouseClient } from "@/lib/clickhouse";

interface PriceData {
  trade_dt: string;
  token_id: string;
  open_price: number;
  high_price: number;
  low_price: number;
  close_price: number;
  question: string;
}

export async function POST(request: Request) {
  try {
    const { event_id } = await request.json();

    if (!event_id) {
      return Response.json({ error: 'Event ID is required' }, { status: 400 });
    }

    const sqlQuery = `
        select *
        from polymarket_market_prices_daily
        WHERE event_id = '${event_id}'
        ORDER BY trade_dt ASC
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const prices = (await result.json()) as PriceData[];

    return Response.json({ data: prices });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
