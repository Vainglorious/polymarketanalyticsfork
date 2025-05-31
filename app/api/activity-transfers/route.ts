import { clickhouseClient } from '@/lib/clickhouse';

interface ActivityTransfer {
  transaction_hash: string;
  tx_type: string;
  block_timestamp: string;
  trader_id: string;
  trader_name: string | null;
  amount_usd: number;
  trader_tags: string | null;
}

export async function POST(request: Request) {
  try {
    const {
      trader_id,
      tx_type,
      min_amount,
      max_amount,
      start_date,
      end_date,
      sortBy,
      sortDesc,
      limit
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

    // Handle tx_type filter (deposit/withdrawal)
    if (tx_type) {
      const types = tx_type
        .split(',')
        .map((type: string) => `'${type.trim()}'`)
        .join(',');
      whereClause += ` AND t.tx_type IN (${types})`;
    }

    // Add range filters for amount
    if (min_amount !== undefined) {
      whereClause += ` AND t.amount_usd >= ${min_amount}`;
    }

    if (max_amount !== undefined) {
      whereClause += ` AND t.amount_usd <= ${max_amount}`;
    }

    // Handle date range filter
    if (start_date) {
      whereClause += ` AND t.block_timestamp >= toDateTime('${start_date} 00:00:00')`;
    }

    if (end_date) {
      // Add 1 day to end_date to make it inclusive of the selected day
      whereClause += ` AND t.block_timestamp < toDateTime(date_add(day, 1, toDate('${end_date}')))`;
    }

    // Build ORDER BY clause
    let orderByClause = 'ORDER BY t.block_timestamp DESC'; // Default ordering

    if (sortBy) {
      const sortDirection = sortDesc ? 'DESC' : 'ASC';

      switch (sortBy) {
        case 'block_timestamp':
          orderByClause = `ORDER BY t.block_timestamp ${sortDirection}`;
          break;
        case 'amount_usd':
          orderByClause = `ORDER BY t.amount_usd ${sortDirection}`;
          break;
        case 'trader_name':
          orderByClause = `ORDER BY tr.trader_name ${sortDirection}`;
          break;
        case 'tx_type':
          orderByClause = `ORDER BY t.tx_type ${sortDirection}`;
          break;
        default:
        // Keep default ordering
      }
    }

    // Use the provided limit or default to 1000
    const queryLimit = limit || 1000;

    const sqlQuery = `
      SELECT 
        t.transaction_hash,
        t.tx_type,
        t.block_timestamp,
        t.trader_id trader_id,
        tr.trader_name,
        t.amount_usd,
        tt.tags as trader_tags
      FROM polymarket_trader_usdc_transfers t
      LEFT JOIN polymarket_traders tr ON t.trader_id = tr.trader_id
      LEFT JOIN polymarket_trader_tags tt ON t.trader_id = tt.trader_id
      ${whereClause}
      ${orderByClause}
      LIMIT ${queryLimit}
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as ActivityTransfer[];

    return Response.json({ data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
