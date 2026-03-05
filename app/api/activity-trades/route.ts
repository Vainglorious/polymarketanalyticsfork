import { clickhouseClient } from '@/lib/clickhouse';

export const revalidate = 300; // 5 minutes in seconds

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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const trader_id = searchParams.get('trader_id');
    const event_id = searchParams.get('event_id');
    const min_value = searchParams.get('min_value');
    const max_value = searchParams.get('max_value');
    const side = searchParams.get('side');
    const market_status = searchParams.get('market_status');
    const trader_tags = searchParams.get('trader_tags');
    const start_date = searchParams.get('start_date');
    const end_date = searchParams.get('end_date');
    const limit = parseInt(searchParams.get('limit') || '1000', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    // Build the inner WHERE clause for the trades subquery (filters that can be pushed down)
    let innerWhereClause = 'WHERE 1=1';

    // Build the outer WHERE clause for filters that need joined tables
    let outerWhereClause = 'WHERE 1=1';

    // Handle multi-select for trader_id (comma-separated) - can be pushed to inner query
    if (trader_id) {
      const traderIds = trader_id
        .split(',')
        .map((id: string) => `'${id.trim()}'`)
        .join(',');
      innerWhereClause += ` AND trader_id IN (${traderIds})`;
    }

// Handle trader_tags filter (comma-separated) - needs join, use outer clause
    if (trader_tags) {
      const tags = trader_tags
        .split(',')
        .map((tag: string) => `'${tag.trim()}'`)
        .join(',');
      outerWhereClause += ` AND tt.tags IN (${tags})`;
    }

    // Handle side filter (buy/sell) - can be pushed to inner query
    if (side) {
      const sides = side
        .split(',')
        .map((s: string) => `'${s.trim().toLowerCase()}'`)
        .join(',');
      if (sides) {
        innerWhereClause += ` AND side IN (${sides})`;
      }
    }

    // Handle date range filter - can be pushed to inner query
    if (start_date) {
      innerWhereClause += ` AND cast(trade_dttm as UInt32) >= toUnixTimestamp(toDate('${start_date}'))`;
    }

    if (end_date) {
      innerWhereClause += ` AND cast(trade_dttm as UInt32) < toUnixTimestamp(date_add(day, 1, toDate('${end_date}')))`;
    }

    // Add range filters for value - can be pushed to inner query
    if (min_value !== undefined && min_value !== null) {
      innerWhereClause += ` AND (amount * price) >= ${parseFloat(min_value)}`;
    }

    if (max_value !== undefined && max_value !== null) {
      innerWhereClause += ` AND (amount * price) <= ${parseFloat(max_value)}`;
    }

    // Handle multi-select for event_id (comma-separated) - needs join, use outer clause
    if (event_id) {
      const eventIds = event_id
        .split(',')
        .map((id: string) => `'${id.trim()}'`)
        .join(',');
      outerWhereClause += ` AND m.event_id IN (${eventIds})`;
    }

    // Handle market status filter - needs join, use outer clause
    if (market_status) {
      const statuses = market_status.split(',');

      if (statuses.length > 0) {
        const statusConditions = [];

        if (statuses.includes('Active')) {
          statusConditions.push('e.closed = 0');
        }

        if (statuses.includes('Closed')) {
          statusConditions.push('e.closed = 1');
        }

        if (statusConditions.length > 0) {
          outerWhereClause += ` AND (${statusConditions.join(' OR ')})`;
        }
      }
    }

    const countQuery = `
    SELECT count(*) as total
    FROM
    (
      SELECT trade_dttm, token_id, trader_id, side, amount, price
      FROM polymarket_trades
      ${innerWhereClause}
      LIMIT 10000
    ) t
    INNER JOIN polymarket_markets_active m ON t.token_id = m.token_id
    INNER JOIN polymarket_events e ON m.event_id = e.event_id
    LEFT JOIN polymarket_traders tr ON t.trader_id = tr.trader_id
    LEFT JOIN polymarket_trader_tags tt ON t.trader_id = tt.trader_id
    ${outerWhereClause}
  `;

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
      SELECT
        trade_dttm,
        token_id,
        trader_id,
        side,
        amount,
        price
      FROM polymarket_trades
      ${innerWhereClause}
      ORDER BY trade_dttm DESC
      LIMIT 100000
    ) t
    INNER JOIN polymarket_markets_active m ON t.token_id = m.token_id
    INNER JOIN polymarket_events e ON m.event_id = e.event_id
    LEFT JOIN polymarket_traders tr ON t.trader_id = tr.trader_id
    LEFT JOIN polymarket_trader_tags tt ON t.trader_id = tt.trader_id
    ${outerWhereClause}
    ORDER BY t.trade_dttm DESC
    LIMIT ${limit} OFFSET ${offset}
  `;

  const [countResult, dataResult] = await Promise.all([
    clickhouseClient.query({ query: countQuery, format: 'JSONEachRow' }),
    clickhouseClient.query({ query: sqlQuery, format: 'JSONEachRow' }),
  ]);

  const countRaw: any[] = await countResult.json();
  const total = Number(countRaw[0]?.total || 0);
  const data = (await dataResult.json()) as ActivityTrade[];

  return new Response(JSON.stringify({
    data,
    total,
    page: Math.floor(offset / limit) + 1,
    pageSize: limit,
    totalPages: Math.ceil(total / limit),
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
    },
  });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
