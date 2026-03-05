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

// Whitelist of allowed sortable columns to prevent SQL injection
const allowedSortColumns: Record<string, string> = {
  trader_name: 't.trader_name',
  event_title: 't.event_title',
  question: 't.question',
  current_shares: 't.current_shares',
  current_value: 't.current_value',
  invested_usd: 't.invested_usd',
  unrealized_gain_usd: 't.unrealized_gain_usd',
  realized_gain_usd: 't.realized_gain_usd',
  overall_gain_usd: 't.overall_gain_usd',
  start_date: 'e.startdate',
  close_date: 'e.enddate'
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const trader_id = searchParams.get('trader_id') || undefined;
    const event_id = searchParams.get('event_id') || undefined;
    const min_value = searchParams.get('min_value') ? Number(searchParams.get('min_value')) : undefined;
    const max_value = searchParams.get('max_value') ? Number(searchParams.get('max_value')) : undefined;
    const min_pnl = searchParams.get('min_pnl') ? Number(searchParams.get('min_pnl')) : undefined;
    const max_pnl = searchParams.get('max_pnl') ? Number(searchParams.get('max_pnl')) : undefined;
    const market_status = searchParams.get('market_status') || undefined;
    const trader_tags = searchParams.get('trader_tags') || undefined;
    const sortBy = searchParams.get('sortBy') || undefined;
    const sortDesc = searchParams.get('sortDesc') === 'true';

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

    // Handle trader_tags filter (UI is single-select)
    // Note: Using LIKE for searching within a semicolon-delimited string (tt.tags)
    // can lead to false positives if a tag is a substring of another
    // (e.g., searching for "AI" could match a tag "PAID" if "PAID" is present in tt.tags).
    // The `has(splitByChar(...))` method is generally more precise for exact tag matching.
    if (trader_tags) {
      const singleTag = trader_tags.trim();
      if (singleTag) {
        // Escape single quotes within the tag name for SQL LIKE pattern
        const escapedTagContent = singleTag.replace(/'/g, "''");
        // Construct the LIKE pattern.
        whereClause += ` AND tt.tags LIKE '%${escapedTagContent}%'`;
      }
    }

    // Determine sorting order
    let orderByClause = 'ORDER BY t.overall_gain_usd DESC'; // Default sort
    if (sortBy && allowedSortColumns[sortBy]) {
      const sortColumn = allowedSortColumns[sortBy];
      orderByClause = `ORDER BY ${sortColumn} ${sortDesc ? 'DESC' : 'ASC'}`;
      // For numeric columns where default behavior might be string-like due to schema, ensure numeric sort
      if (
        [
          'current_shares',
          'current_value',
          'invested_usd',
          'unrealized_gain_usd',
          'realized_gain_usd',
          'overall_gain_usd'
        ].includes(sortBy)
      ) {
        // ClickHouse generally handles numeric types correctly, but if issues arise, explicit casting or using abs() for certain default views might be needed.
        // For overall_gain_usd, if we want to sort by magnitude primarily:
        if (sortBy === 'overall_gain_usd') {
          orderByClause = `ORDER BY ${sortColumn} ${sortDesc ? 'DESC' : 'ASC'}`;
        } // For other numeric types, direct sort is usually fine.
      }
    } else if (sortBy) {
      console.warn(`Invalid sortBy parameter: ${sortBy}. Using default sort.`);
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
      ${orderByClause} 
      LIMIT 1000
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as ActivityPosition[];

    return Response.json({ data }, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
      }
  });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
