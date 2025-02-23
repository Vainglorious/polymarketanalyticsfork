import { clickhouseClient } from "@/lib/clickhouse";

interface MarketHolder {
  event_id: string;
  event_title: string;
  question: string;
  total_current_shares: string;
  total_traders: number;
  trader?: string;
  trader_name?: string;
  holder_shares?: string;
  rank?: number;
}

export async function POST(request: Request) {
  try {
    const { event_id } = await request.json();

    // Query to get totals and top holders in one go
    const sqlQuery = `
      select *
      from polymarket_markets_top_holders
      where 1=1
      AND event_id = '${event_id}'
      order by question, rank
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rows = (await result.json()) as MarketHolder[];

    // Process and combine the data
    const processedData = Object.values(
      rows.reduce((acc: any, row: any) => {
        if (!acc[row.question]) {
          acc[row.question] = {
            question: row.question,
            event_title: row.event_title,
            total_shares: Number(row.total_current_shares),
            unique_traders: Number(row.total_traders),
            holders: []
          };
        }

        if (row.trader_id) {
          acc[row.question].holders.push({
            trader: row.trader_name,
            trader_id: row.trader_id,
            shares: Number(row.holder_shares),
            percentage:
              (Number(row.holder_shares) / Number(row.total_current_shares)) *
              100
          });
        }

        return acc;
      }, {})
    );

    return Response.json({ data: processedData });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data' },
      { status: 500 }
    );
  }
}
