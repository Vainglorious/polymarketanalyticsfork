import { clickhouseClient } from '@/lib/clickhouse';

export interface GroupedMarketStats {
  event_id: string;
  market_id: string;
  event_title: string;
  event_description: string;
  market_title: string;
  event_start_date: string;
  event_end_date: string;
  event_status: 'Active' | 'Closed';
  market_status: 'Active' | 'Closed';
  outcome_1_title: string;
  outcome_1_price: number;
  outcome_2_title: string;
  outcome_2_price: number;
  event_tags: string[];
  event_creator: string;
  event_icon: string;
  market_icon: string;
  event_open_interest: number;
  event_volume: number;
  market_volume: number;
  market_open_interest: number;
  // Additional properties for UI state management
  isSubRow?: boolean;
  parentId?: string;
}

export const dynamic = 'force-dynamic'; // Disable caching for this route

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    let sqlQuery = `
      WITH moi AS (
          SELECT 
              m.event_id, 
              m.market_id,
              MAX(oi.amount) AS market_open_interest_total
          FROM polymarket_markets_active m
          LEFT JOIN polymarket_market_open_interest_latest oi final ON m.condition_id = oi.id
          GROUP BY m.event_id, m.market_id, m.condition_id
      ),
      event_oi AS (
          SELECT 
              event_id, 
              SUM(market_open_interest_total) AS total_open_interest
          FROM moi
          GROUP BY event_id
      )

      SELECT distinct
          e.event_id AS event_id,
          m.market_id as market_id,
          e.title AS event_title,
          e.description as event_description,
          case when m.groupitemtitle = '' then e.title else m.groupitemtitle end AS market_title,
          toDate(e.startdate) AS event_start_date,
          toDate(e.enddate) AS event_end_date,
          (case when e.closed = TRUE then 'Closed' else 'Active' end) AS event_status,
          (case when m.closed = TRUE then 'Closed' else 'Active' end) AS market_status,
          o1.outcome_title AS outcome_1_title,
          o1.outcome_price AS outcome_1_price,
          o2.outcome_title AS outcome_2_title,
          o2.outcome_price AS outcome_2_price,
          e.tags AS event_tags,
          e.creator_name as event_creator,
          e.icon AS event_icon,
          m.icon as market_icon,
          COALESCE(eo.total_open_interest, 0) AS event_open_interest,
          e.volume as event_volume,
          m.volume as market_volume,
          coalesce(moi.market_open_interest_total,0) as market_open_interest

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

      LEFT JOIN event_oi eo ON e.event_id = eo.event_id
      
      LEFT JOIN moi ON m.market_id = moi.market_id
    `;

    if (query) {
      // Sanitize the query to prevent SQL injection.
      // ClickHouse's escape-string function is not directly available here,
      // so we'll use a simple replacement. For more robust sanitization,
      // a dedicated library or parameterized queries (if supported by the client) would be better.
      const sanitizedQuery = query.replace(/'/g, "''");
      sqlQuery += `
      WHERE
        lowerUTF8(e.title) LIKE '%${sanitizedQuery.toLowerCase()}%' OR
        lowerUTF8(m.groupitemtitle) LIKE '%${sanitizedQuery.toLowerCase()}%' OR
        lowerUTF8(e.description) LIKE '%${sanitizedQuery.toLowerCase()}%' OR
        lowerUTF8(e.tags) LIKE '%${sanitizedQuery.toLowerCase()}%' OR
        lowerUTF8(o1.outcome_title) LIKE '%${sanitizedQuery.toLowerCase()}%' OR
        lowerUTF8(o2.outcome_title) LIKE '%${sanitizedQuery.toLowerCase()}%'
      `;
    }

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rawData = await result.json();

    if (!Array.isArray(rawData)) {
      return Response.json({ data: [] });
    }

    // Process the data to ensure correct types
    const processedData = rawData.map((item: any) => ({
      ...item,
      event_open_interest: Number(item.event_open_interest || 0),
      event_volume: Number(item.event_volume || 0),
      outcome_1_price: Number(item.outcome_1_price || 0),
      outcome_2_price: Number(item.outcome_2_price || 0),
      market_volume: Number(item.market_volume || 0),
      market_open_interest: Number(item.market_open_interest || 0),
      event_tags: item.event_tags
        ? item.event_tags.split(';').map((tag: string) => tag.trim())
        : []
    })) as GroupedMarketStats[];

    return Response.json(
      { data: processedData },
      {
        headers: {
          'Cache-Control': 'no-store'
        }
      }
    );
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data', data: [] },
      { status: 500 }
    );
  }
}
