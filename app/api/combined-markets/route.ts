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

type SearchOperator = 'AND' | 'OR' | 'NOT';

interface ParsedSearchTerm {
  operator: SearchOperator;
  term: string;
}

const parseSearchTerm = (term: string): ParsedSearchTerm => {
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

// Sanitize input to prevent SQL injection (escape special chars)
const sanitize = (str: string): string => {
  return str.replace(/'/g, "\\'").replace(/\\/g, '\\\\');
};

// Allowed sort columns to prevent injection via sortBy
const ALLOWED_SORT_COLUMNS = new Set([
  'market_volume',
  'market_open_interest',
  'event_start_date',
  'event_end_date',
  'event_title',
  'market_title',
  'source',
  'market_status',
  'outcome_1_price',
  'outcome_2_price'
]);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const searchQuery = searchParams.get('searchQuery') || undefined;
    const selectedSources = searchParams.get('selectedSources')
      ? searchParams.get('selectedSources')!.split(',')
      : undefined;
    const selectedStatuses = searchParams.get('selectedStatuses')
      ? searchParams.get('selectedStatuses')!.split(',')
      : undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '100', 10);
    const sortBy = searchParams.get('sortBy') || 'market_open_interest';
    const sortOrder = searchParams.get('sortOrder') || 'DESC';

    // Validate pagination params
    const validPage = Math.max(1, Math.floor(Number(page) || 1));
    const validPageSize = Math.min(
      500,
      Math.max(1, Math.floor(Number(pageSize) || 100))
    );
    const offset = (validPage - 1) * validPageSize;

    // Validate sort params
    const validSortBy = ALLOWED_SORT_COLUMNS.has(sortBy)
      ? sortBy
      : 'market_open_interest';
    const validSortOrder = sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // Build WHERE clauses based on filters
    let whereConditions = [];

    if (searchQuery) {
      const searchTerms = searchQuery
        .split(',')
        .map((term: string) => term.trim())
        .filter(Boolean);

      if (searchTerms.length > 0) {
        const andTerms: string[] = [];
        const orTerms: string[] = [];
        const notTerms: string[] = [];

        searchTerms.forEach((term: string) => {
          const { operator, term: cleanTerm } = parseSearchTerm(term);
          const safeTerm = sanitize(cleanTerm);

          switch (operator) {
            case 'AND':
              andTerms.push(safeTerm);
              break;
            case 'OR':
              orTerms.push(safeTerm);
              break;
            case 'NOT':
              notTerms.push(safeTerm);
              break;
          }
        });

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
        .map((source: string) => `source ILIKE '${sanitize(source)}'`)
        .join(' OR ');
      whereConditions.push(`(${sourceConditions})`);
    }

    if (selectedStatuses && selectedStatuses.length > 0) {
      const statusConditions = selectedStatuses
        .map((status: string) => `market_status = '${sanitize(status)}'`)
        .join(' OR ');
      whereConditions.push(`(${statusConditions})`);
    }

    const whereClause =
      whereConditions.length > 0
        ? 'WHERE ' + whereConditions.join(' AND ')
        : '';

    // Run count and data queries in parallel
    const countQuery = `
      SELECT count(*) as total 
      FROM polymarket_kalshi_limitless_markets FINAL 
      ${whereClause}
    `;

    const dataQuery = `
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
      FROM polymarket_kalshi_limitless_markets FINAL
      ${whereClause}
      ORDER BY ${validSortBy} ${validSortOrder}
      LIMIT ${validPageSize} OFFSET ${offset}
    `;

    const [countResult, dataResult] = await Promise.all([
      clickhouseClient.query({ query: countQuery, format: 'JSONEachRow' }),
      clickhouseClient.query({ query: dataQuery, format: 'JSONEachRow' })
    ]);

    const countRaw: any[] = await countResult.json();
    const total = Number(countRaw[0]?.total || 0);

    const rawData = await dataResult.json();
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

    return Response.json(
      {
        data,
        total,
        page: validPage,
        pageSize: validPageSize,
        totalPages: Math.ceil(total / validPageSize)
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300"
        }
      }
    );
  } catch (error) {
    console.error('Error running query:', error);
    return Response.json(
      { error: 'An error occurred while fetching data', data: [], total: 0 },
      { status: 500 }
    );
  }
}
