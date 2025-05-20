import { clickhouseClient } from '@/lib/clickhouse';

interface ActivityPosition {
  trader_id: string;
  trader_name: string;
  event_id: string;
  event_title: string;
  question: string;
  current_shares: number;
  current_value: number;
  invested_usd: number;
  unrealized_gain_usd: number;
  realized_gain_usd: number;
  overall_gain_usd: number;
  tags?: string;
  creator_name?: string;
  market_icon?: string;
  trader_tags?: string;
  start_date?: string;
  close_date?: string;
  closed?: boolean;
}

export async function POST(request: Request) {
  try {
    const {
      trader_id,
      event_id,
      min_value,
      max_value,
      min_pnl,
      max_pnl,
      market_status,
      trader_tags
    } = await request.json();

    // Build the WHERE clause based on the provided filters
    let whereClause =
      "WHERE e.startdate >= '2023-01-01' and t.trader_name not like 'Anon (0x%'";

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
      whereClause += ` AND t.event_id IN (${eventIds})`;
    }

    // Add range filters for value, invested, and overall PnL
    if (min_value !== undefined) {
      whereClause += ` AND t.current_value >= ${min_value}`;
    }

    if (max_value !== undefined) {
      whereClause += ` AND t.current_value <= ${max_value}`;
    }

    if (min_pnl !== undefined) {
      whereClause += ` AND t.overall_gain_usd >= ${min_pnl}`;
    }

    if (max_pnl !== undefined) {
      whereClause += ` AND t.overall_gain_usd <= ${max_pnl}`;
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

    // Handle trader_tags filter (comma-separated, but expecting single tag due to UI)
    if (trader_tags) {
      const traderTagsArray = trader_tags
        .split(',') //Though UI is single, API supports multiple if sent directly
        .map((tag: string) => `'${tag.trim()}'`)
        .join(',');
      if (traderTagsArray) {
        // Ensure not empty string if trader_tags was just an empty string or spaces
        whereClause += ` AND arrayExists(x -> x IN (${traderTagsArray}), splitByChar(';', tt.tags))`;
      }
    }

    const sqlQuery = `
      SELECT 
        t.trader_id as trader_id,
        t.trader_name,
        t.event_id as event_id,
        t.event_title,
        t.question,
        t.current_shares,
        t.current_value,
        t.invested_usd,
        t.unrealized_gain_usd,
        t.realized_gain_usd,
        t.overall_gain_usd,
        e.tags,
        e.creator_name,
        t.market_icon,
        tt.tags as trader_tags,
        e.startdate as start_date,
        e.enddate as close_date,
        e.closed
      FROM polymarket_trader_positions_pnl_latest t
      LEFT JOIN polymarket_events e
        ON t.event_id = e.event_id
      LEFT JOIN polymarket_trader_tags as tt
        ON lower(t.trader_id) = lower(tt.trader_id)
      ${whereClause}
      ORDER BY abs(t.overall_gain_usd) DESC
      LIMIT 1000
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as ActivityPosition[];

    return Response.json({ data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
