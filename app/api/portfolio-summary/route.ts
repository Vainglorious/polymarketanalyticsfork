import { clickhouseClient } from '@/lib/clickhouse';

interface PortfolioSummary {
  total_current_value: number;
  total_overall_gain: number;
  total_win_amount: number;
  total_loss_amount: number;
}

export async function POST(request: Request) {
  try {
    const { trader_ids } = await request.json();

    if (!Array.isArray(trader_ids) || trader_ids.length === 0) {
      return Response.json(
        { error: 'Missing or invalid trader_ids array' },
        { status: 400 }
      );
    }

    // Format IDs for the IN clause, ensuring proper escaping
    const formattedTraderIds = trader_ids
      .map((id) => `'${id.toLowerCase().replace(/'/g, "\\'")}'`) // Lowercase and escape single quotes
      .join(',');

    const sqlQuery = `
      SELECT
        sum(total_current_value) as total_current_value,
        sum(overall_gain) as total_overall_gain,
        sum(win_amount) as total_win_amount,
        sum(loss_amount) as total_loss_amount
      FROM polymarket_trader_leaderboards 
      WHERE lower(trader) IN (${formattedTraderIds})
      and tag = 'Overall'
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const data = await result.json<PortfolioSummary[]>();

    // The query returns one row with the sums
    const summary =
      data.length > 0
        ? data[0]
        : {
            total_current_value: 0,
            total_overall_gain: 0,
            total_win_amount: 0,
            total_loss_amount: 0
          };

    return Response.json({ data: summary });
  } catch (error) {
    console.error('Error running portfolio summary query:', error);
    return Response.json(
      { error: 'An error occurred while fetching summary data' },
      { status: 500 }
    );
  }
}
