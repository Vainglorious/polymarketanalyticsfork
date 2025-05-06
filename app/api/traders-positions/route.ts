import { clickhouseClient } from '@/lib/clickhouse';

// Add interface at the top
interface TraderPosition {
  trader_name: string;
  tags: string[];
  market_icon?: string;
  [key: string]: any; // for other fields
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { trader_id, trader_ids } = body;

    let sqlQuery = '';
    let whereClause = '';

    if (trader_id && typeof trader_id === 'string') {
      // Handle single trader ID
      const formattedTraderId = trader_id.toLowerCase().replace(/'/g, "\\'");
      whereClause = `WHERE lower(trader_id) = '${formattedTraderId}'`;
    } else if (Array.isArray(trader_ids) && trader_ids.length > 0) {
      // Handle multiple trader IDs
      const formattedTraderIds = trader_ids
        .map((id) => `'${id.toLowerCase().replace(/'/g, "\\'")}'`) // Lowercase and escape single quotes
        .join(',');
      whereClause = `WHERE lower(trader_id) IN (${formattedTraderIds})`;
    } else {
      // Neither valid trader_id nor trader_ids provided
      return Response.json(
        { error: 'Missing or invalid trader_id or trader_ids' },
        { status: 400 }
      );
    }

    sqlQuery = `
      SELECT 
        trader_id trader, // Keep alias 'trader' for consistency if needed elsewhere
        trader_name,
        event_id,
        event_title,
        question,
        tags,
        current_shares,
        current_value,
        invested_usd,
        unrealized_gain_usd,
        realized_gain_usd,
        overall_gain_usd,
        market_icon
      FROM polymarket_trader_positions_pnl_latest
      ${whereClause}
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = (await result.json()) as TraderPosition[];

    return Response.json({ data }); // Return only the data array
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
