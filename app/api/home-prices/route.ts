import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export const revalidate = 900; // Cache for 15 minutes

export async function GET() {
  try {
    const result = await clickhouseClient.query({
      query: `
        SELECT distinct
            e.event_id AS event_id,
            m.market_id as market_id,
            e.title AS event_title,
            case when m.groupitemtitle = '' then e.title else m.groupitemtitle end AS market_title,
            toDate(e.startdate) AS event_start_date,
            toDate(e.enddate) AS event_end_date,
            o1.outcome_title AS outcome_1_title,
            o1.outcome_price AS outcome_1_price,
            o2.outcome_title AS outcome_2_title,
            o2.outcome_price AS outcome_2_price,
            m.one_day_price_change,
            (m.one_day_price_change / (o1.outcome_price - m.one_day_price_change) ) as one_day_price_change_pct,
            e.tags AS event_tags,
            e.icon AS event_icon,
            m.icon as market_icon,
            m.volume as market_volume

        FROM polymarket_events e

        INNER JOIN polymarket_markets_active m ON m.event_id = e.event_id

        LEFT JOIN (
            SELECT
                m.market_id,
                m.token_id AS outcome_id,
                m.outcome AS outcome_title,
                m.outcome_price,
                ROW_NUMBER() OVER (PARTITION BY m.market_id ORDER BY m.outcome desc) as outcome_number
            FROM polymarket_markets_active m
        ) o1
            ON m.market_id = o1.market_id AND o1.outcome_number = 1

        LEFT JOIN (
            SELECT
                m.market_id,
                m.token_id AS outcome_id,
                m.outcome AS outcome_title,
                m.outcome_price,
                ROW_NUMBER() OVER (PARTITION BY m.market_id ORDER BY m.outcome desc) as outcome_number
            FROM polymarket_markets_active m
        ) o2
            ON m.market_id = o2.market_id AND o2.outcome_number = 2

        where 1=1
        and m.closed = FALSE

        order by outcome_1_price desc
      `,
      format: 'JSONEachRow'
    });

    const data = await result.json();

    return NextResponse.json(
      { data },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200'
        }
      }
    );
  } catch (error) {
    console.error('Error fetching home prices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch home prices' },
      { status: 500 }
    );
  }
}
