import { clickhouseClient } from '@/lib/clickhouse';

export interface MarketSummaryData {
  name: string;
  status: string;
  active: string; // Assuming 'Yes'/'No' or similar based on example
  price: number;
  icon_url: string;
  volume: number;
  open_interest: number;
  token_id?: string; // Optional: If available from the view
}

export const dynamic = 'force-dynamic'; // Disable caching for this route

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { eventId } = body;

    if (!eventId) {
      return Response.json(
        { error: 'eventId is required', data: [] },
        { status: 400 }
      );
    }

    // NOTE: The user provided query `select * from polymarket_market_summary_v(event_id='...')`
    // might return columns without headers. We need to know the exact column names or order
    // to map them correctly to MarketSummaryData. Assuming the order from the example:
    // Name, Status, Active, Price, Icon URL, Volume, Open Interest
    // Adjust the mapping below if the actual column names/order differ.
    const sqlQuery = `SELECT * FROM polymarket_market_summary_v(event_id='${eventId}')`;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow' // Using JSONEachRow assuming the view returns structured data
      // If it returns raw rows, 'TabSeparated' or similar might be needed, requiring manual parsing.
    });

    const rawData = await result.json();

    if (!Array.isArray(rawData)) {
      console.error('Unexpected data format from ClickHouse:', rawData);
      return Response.json(
        { error: 'Failed to parse market summary data', data: [] },
        { status: 500 }
      );
    }

    // Map the raw data based on the actual column names from the logs.
    const summaryData = rawData
      .map((row: any) => {
        // Check if the row is an object and has the expected properties
        if (
          typeof row === 'object' &&
          row !== null &&
          'market_title' in row &&
          'market_status' in row &&
          'outcome' in row && // 'active' might correspond to 'outcome' or 'market_status'?
          'price' in row &&
          'market_icon' in row &&
          'market_volume' in row &&
          'market_open_interest' in row
        ) {
          return {
            name: row.market_title, // Use market_title for the name/label
            status: row.market_status,
            active: row.outcome, // Assuming 'active' in the type corresponds to 'outcome' here
            price: Number(row.price || 0) * 100, // Multiply price by 100
            icon_url: row.market_icon,
            volume: Number(row.market_volume || 0),
            open_interest: Number(row.market_open_interest || 0),
            token_id: row.token_id || undefined // Keep if token_id exists in the view
          };
        }
        // Remove the less reliable array fallback
        console.warn('Could not map row (unexpected format):', row);
        return null; // Skip rows that don't match expected format
      })
      .filter(Boolean) as MarketSummaryData[];

    return Response.json(
      { data: summaryData },
      {
        headers: {
          'Cache-Control': 'no-store' // Or adjust caching as needed
        }
      }
    );
  } catch (error) {
    console.error('Error fetching market summary:', error);
    return Response.json(
      {
        error: 'An error occurred while fetching market summary data',
        data: []
      },
      { status: 500 }
    );
  }
}
