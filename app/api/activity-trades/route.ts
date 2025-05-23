import { clickhouseClient } from '@/lib/clickhouse';

interface ActivityTrade {
  trade_dttm: string;
  trader_id: string;
  trader_name: string;
  side: string;
  amount: number;
  price: number;
  value: number;
  event_id: string;
  market_title: string;
  market_subtitle: string;
  outcome: string;
  market_icon: string;
  trader_tags: string;
}

export async function POST(request: Request) {
  try {
    const {
      trader_id,
      event_id,
      min_value,
      max_value,
      side,
      market_status,
      start_date,
      end_date
    } = await request.json();

    // Build the WHERE clause based on the provided filters
    let whereClause = 'WHERE 1=1';

    // Handle multi-select for trader_id (comma-separated)
    if (trader_id) {
      const traderIds = trader_id
        .split(',')
        .map((id: string) => `'${id.trim()}'`)
        .join(',');
      whereClause += ` AND t.trader_id IN (${traderIds})`;
    }

    // Handle multi-select for event_id (comma-separated)
    if (event_id) {
      const eventIds = event_id
        .split(',')
        .map((id: string) => `'${id.trim()}'`)
        .join(',');
      whereClause += ` AND m.event_id IN (${eventIds})`;
    }

    // Add range filters for value
    if (min_value !== undefined) {
      whereClause += ` AND (t.amount * t.price) >= ${min_value}`;
    }

    if (max_value !== undefined) {
      whereClause += ` AND (t.amount * t.price) <= ${max_value}`;
    }

    // Handle side filter (buy/sell)
    if (side) {
      const sides = side
        .split(',')
        .map((s: string) => `'${s.trim().toLowerCase()}'`)
        .join(',');
      if (sides) {
        whereClause += ` AND t.side IN (${sides})`;
      }
    }

    // Handle market status filter
    if (market_status) {
      const statuses = market_status.split(',');

      if (statuses.length > 0) {
        // Build a condition for each status
        const statusConditions = [];

        if (statuses.includes('Active')) {
          statusConditions.push('e.closed = 0');
        }

        if (statuses.includes('Closed')) {
          statusConditions.push('e.closed = 1');
        }

        // Add the combined status conditions if any exist
        if (statusConditions.length > 0) {
          whereClause += ` AND (${statusConditions.join(' OR ')})`;
        }
      }
    }

    // Handle date range filter for trade_dttm
    if (start_date) {
      whereClause += ` AND cast(t.trade_dttm as UInt32) >= toUnixTimestamp(toDate('${start_date}'))`;
    }

    if (end_date) {
      // Add 1 day to end_date to make it inclusive of the selected day
      whereClause += ` AND cast(t.trade_dttm as UInt32) < toUnixTimestamp(date_add(day, 1, toDate('${end_date}')))`;
    }

    const sqlQuery = `
      SELECT 
        fromUnixTimestamp(cast(t.trade_dttm as UInt32)) as trade_dttm,
        t.trader_id as trader_id,
        tr.trader_name,
        t.side,
        t.amount,
        t.price,
        (t.amount * t.price) as value,
        m.event_id as event_id,
        e.title as market_title,
        m.groupitemtitle as market_subtitle,
        m.outcome,
        m.icon as market_icon,
        tt.tags as trader_tags
      FROM 
      (
      select 
          trade_dttm,
          token_id,
          trader_id,
          side,
          amount,
          price
      from polymarket_trades
      order by trade_dttm desc
      ) t
      INNER JOIN polymarket_markets_active m ON t.token_id = m.token_id
      INNER JOIN polymarket_events e ON m.event_id = e.event_id
      LEFT JOIN polymarket_traders tr ON t.trader_id = tr.trader_id
      left join polymarket_trader_tags tt on t.trader_id = tt.trader_id
      ${whereClause}
      LIMIT 1000
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as ActivityTrade[];

    return Response.json({ data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
