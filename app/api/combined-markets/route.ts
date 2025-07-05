import { clickhouseClient } from '@/lib/clickhouse';

interface CombinedMarketData {
  event_id: string;
  market_id: string;
  event_title: string;
  market_title: string;
  event_start_date: string;
  event_end_date: string;
  market_status: string;
  outcome_1_title: string;
  outcome_2_title: string;
  outcome_1_price: number;
  outcome_2_price: number;
  event_tags: string[];
  event_icon: string;
  event_slug: string;
  source: string;
  market_volume: number;
  market_open_interest: number;
  event_description: string;
}

// Define operator types
type SearchOperator = 'AND' | 'OR' | 'NOT';

// Parse search term to get operator and term
interface ParsedSearchTerm {
  operator: SearchOperator;
  term: string;
}

// Function to parse search terms with operators
const parseSearchTerm = (term: string): ParsedSearchTerm => {
  // Default is AND
  let operator: SearchOperator = 'AND';
  let cleanTerm = term.trim();

  if (term.startsWith('+')) {
    operator = 'AND';
    cleanTerm = term.substring(1).trim();
  } else if (term.startsWith('|')) {
    operator = 'OR';
    cleanTerm = term.substring(1).trim();
  } else if (term.startsWith('-')) {
    operator = 'NOT';
    cleanTerm = term.substring(1).trim();
  }

  return { operator, term: cleanTerm };
};

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { searchQuery, selectedSources, selectedStatuses } = body;

    // Build WHERE clauses based on filters
    let whereConditions = [];

    if (searchQuery) {
      // Handle multiple search terms (comma-separated)
      const searchTerms = searchQuery
        .split(',')
        .map((term: string) => term.trim())
        .filter(Boolean);

      if (searchTerms.length > 0) {
        // Group by operator type
        const andTerms: string[] = [];
        const orTerms: string[] = [];
        const notTerms: string[] = [];

        searchTerms.forEach((term: string) => {
          const { operator, term: cleanTerm } = parseSearchTerm(term);

          switch (operator) {
            case 'AND':
              andTerms.push(cleanTerm);
              break;
            case 'OR':
              orTerms.push(cleanTerm);
              break;
            case 'NOT':
              notTerms.push(cleanTerm);
              break;
          }
        });

        // Process AND terms (all must match)
        if (andTerms.length > 0) {
          const andConditions = andTerms.map((term) => {
            return `(event_title ILIKE '%${term}%' OR 
              market_title ILIKE '%${term}%' OR 
              outcome_1_title ILIKE '%${term}%' OR 
              outcome_2_title ILIKE '%${term}%' OR 
              event_description ILIKE '%${term}%' OR 
              event_tags ILIKE '%${term}%' OR 
              source ILIKE '%${term}%' OR 
              toString(event_start_date) ILIKE '%${term}%' OR 
              toString(event_end_date) ILIKE '%${term}%')`;
          });
          whereConditions.push(`(${andConditions.join(' AND ')})`);
        }

        // Process OR terms (any can match)
        if (orTerms.length > 0) {
          const orConditions = orTerms.map((term) => {
            return `(event_title ILIKE '%${term}%' OR 
              market_title ILIKE '%${term}%' OR 
              outcome_1_title ILIKE '%${term}%' OR 
              outcome_2_title ILIKE '%${term}%' OR 
              event_description ILIKE '%${term}%' OR 
              event_tags ILIKE '%${term}%' OR 
              source ILIKE '%${term}%' OR 
              toString(event_start_date) ILIKE '%${term}%' OR 
              toString(event_end_date) ILIKE '%${term}%')`;
          });
          whereConditions.push(`(${orConditions.join(' OR ')})`);
        }

        // Process NOT terms (none should match)
        if (notTerms.length > 0) {
          const notConditions = notTerms.map((term) => {
            return `(event_title NOT ILIKE '%${term}%' AND 
              market_title NOT ILIKE '%${term}%' AND 
              outcome_1_title NOT ILIKE '%${term}%' AND 
              outcome_2_title NOT ILIKE '%${term}%' AND 
              event_description NOT ILIKE '%${term}%' AND 
              event_tags NOT ILIKE '%${term}%' AND 
              source NOT ILIKE '%${term}%' AND 
              toString(event_start_date) NOT ILIKE '%${term}%' AND 
              toString(event_end_date) NOT ILIKE '%${term}%')`;
          });
          notConditions.forEach((condition) => {
            whereConditions.push(condition);
          });
        }
      }
    }

    if (selectedSources && selectedSources.length > 0) {
      const sourceConditions = selectedSources
        .map((source: string) => `source ILIKE '${source}'`)
        .join(' OR ');
      whereConditions.push(`(${sourceConditions})`);
    }

    if (selectedStatuses && selectedStatuses.length > 0) {
      const statusConditions = selectedStatuses
        .map((status: string) => `market_status = '${status}'`)
        .join(' OR ');
      whereConditions.push(`(${statusConditions})`);
    }

    const whereClause =
      whereConditions.length > 0
        ? 'WHERE ' + whereConditions.join(' AND ')
        : '';

    const sqlQuery = `
      SELECT 
        event_id,
        market_id,
        event_title,
        market_title,
        event_start_date,
        event_end_date,
        market_status,
        outcome_1_title,
        outcome_2_title,
        outcome_1_price,
        outcome_2_price,
        event_tags,
        event_icon,
        event_slug,
        source,
        market_volume,
        market_open_interest,
        event_description
      FROM polymarket_kalshi_limitless_markets
      ${whereClause}
      LIMIT 100000
    `;

    const result = await clickhouseClient.query({
      query: sqlQuery,
      format: 'JSONEachRow'
    });

    const rawData = await result.json();
    const data = rawData.map((item: any) => ({
      ...item,
      event_tags: item.event_tags
        ? item.event_tags.split(';').map((tag: string) => tag.trim())
        : [],
      event_start_date: item.event_start_date
        ? new Date(item.event_start_date).toISOString().split('T')[0]
        : null,
      event_end_date: item.event_end_date
        ? new Date(item.event_end_date).toISOString().split('T')[0]
        : null,
      market_volume: item.market_volume,
      market_open_interest: item.market_open_interest
    })) as CombinedMarketData[];

    return Response.json({ data });
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data', data: [] },
      { status: 500 }
    );
  }
}
