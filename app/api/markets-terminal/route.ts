import { clickhouseClient, escapeStr } from '@/lib/clickhouse';
import { NextResponse } from 'next/server';
import { SortingState } from '@tanstack/react-table';

// Type for the incoming request body filters
interface TerminalFilters {
  selectedEvents?: string[];
  selectedMarkets?: string[];
  selectedOutcomes?: string[];
  selectedStatus?: 'all' | 'active' | 'inactive';
  searchTags?: string[];
  selectedTags?: string[];
  priceRange?: [number, number];
  changeRange?: [number, number];
  startDateRange?: [string | null, string | null]; // Use strings for API
  endDateRange?: [string | null, string | null]; // Use strings for API
}

// Type for pagination and sorting parameters
interface QueryParams {
  limit?: number;
  offset?: number;
  sorting?: SortingState;
}

// Interface for the data returned by the query
interface MarketTerminalData {
  token_id: string;
  event_id: string;
  icon: string;
  event_icon: string;
  slug: string;
  market: string;
  sub_market: string;
  outcome: string;
  status: boolean;
  latest_price: number;
  pct_change_24h: number;
  enddate: string; // Keep as string from DB
  startdate: string; // Keep as string from DB
  tags: string[]; // This will be parsed later
}

const parseTags = (tags: string | null): string[] => {
  if (!tags) return [];
  return tags
    .split(';')
    .map((tag) => tag.trim())
    .filter(Boolean);
};

// Helper to safely build IN clauses
const buildInClause = (field: string, values?: string[]): string => {
  if (!values || values.length === 0) return '';
  const escapedValues = values.map(escapeStr).join(', ');
  return ` AND ${field} IN (${escapedValues})`;
};

// Helper to build range clauses
const buildRangeClause = (
  field: string,
  range?: [number | null, number | null]
): string => {
  if (!range) return '';
  let clause = '';
  if (range[0] !== null) {
    clause += ` AND ${field} >= ${range[0]}`;
  }
  if (range[1] !== null) {
    clause += ` AND ${field} <= ${range[1]}`;
  }
  return clause;
};

// Helper to build date range clauses
const buildDateRangeClause = (
  field: string,
  range?: [string | null, string | null]
): string => {
  if (!range) return '';
  let clause = '';
  if (range[0]) {
    clause += ` AND ${field} >= ${escapeStr(range[0])}`;
  }
  if (range[1]) {
    // Add 1 day to the end date for inclusive range if it's just a date
    const endDate = new Date(range[1]);
    endDate.setDate(endDate.getDate() + 1);
    const inclusiveEndDate = endDate.toISOString().split('T')[0];
    clause += ` AND ${field} < ${escapeStr(inclusiveEndDate)}`;
  }
  return clause;
};

// Helper for search tags with OR override logic
const buildSearchClause = (fields: string[], searchTags?: string[]): string => {
  if (!searchTags || searchTags.length === 0) return '';

  // Separate tags by operator
  const andTags = searchTags
    .filter((tag) => tag.startsWith('+') || !/^[+|\-]/.test(tag)) // Default to AND if no prefix
    .map((tag) =>
      tag
        .replace(/^[+|\-]/, '')
        .trim()
        .toLowerCase()
    )
    .filter(Boolean);
  const orTags = searchTags
    .filter((tag) => tag.startsWith('|'))
    .map((tag) => tag.substring(1).trim().toLowerCase())
    .filter(Boolean);
  const notTags = searchTags
    .filter((tag) => tag.startsWith('-'))
    .map((tag) => tag.substring(1).trim().toLowerCase())
    .filter(Boolean);

  // Function to create the inner LIKE/NOT LIKE conditions for a single tag across multiple fields
  const createFieldConditions = (
    tag: string,
    useNotLike: boolean = false
  ): string => {
    const operator = useNotLike ? 'NOT LIKE' : 'LIKE';
    const escapedTag = escapeStr(`%${tag}%`);
    return fields
      .map((field) => `lower(${field}) ${operator} ${escapedTag}`)
      .join(useNotLike ? ' AND ' : ' OR ');
  };

  let mainCondition = '';
  // Generate conditions for AND and OR tags separately
  const andSqlConditions =
    andTags.length > 0
      ? andTags.map((tag) => `(${createFieldConditions(tag)})`).join(' AND ')
      : '';
  const orSqlConditions =
    orTags.length > 0
      ? orTags.map((tag) => `(${createFieldConditions(tag)})`).join(' OR ')
      : '';

  // Combine AND and OR conditions based on existence
  if (andSqlConditions && orSqlConditions) {
    mainCondition = ` AND ( (${andSqlConditions}) OR (${orSqlConditions}) )`;
  } else if (andSqlConditions) {
    mainCondition = ` AND (${andSqlConditions})`;
  } else if (orSqlConditions) {
    mainCondition = ` AND (${orSqlConditions})`;
  } else if (notTags.length > 0) {
    mainCondition = ''; // Only apply NOT logic below if no AND/OR tags
  } else {
    return ''; // No relevant tags
  }

  // Always apply NOT conditions
  let notCondition = '';
  if (notTags.length > 0) {
    // For NOT, *all* fields must NOT contain the tag
    const notConditions = notTags
      .map((tag) => `(${createFieldConditions(tag, true)})`)
      .join(' AND ');
    notCondition = ` AND (${notConditions})`;
  }

  return mainCondition + notCondition;
};

// Helper for selected tags (simple AND for now)
const buildSelectedTagsClause = (selectedTags?: string[]): string => {
  if (!selectedTags || selectedTags.length === 0) return '';
  // Assumes tags are stored semicolon-separated
  // Uses hasAll for exact tag matching if available, otherwise LIKE
  // For simplicity, using multiple LIKE clauses for AND logic
  return selectedTags
    .map((tag) => {
      const escapedTag = escapeStr(`%${tag.trim()}%`); // Check if tag exists
      const escapedTagStart = escapeStr(`${tag.trim()};%`); // Check start
      const escapedTagMiddle = escapeStr(`%;${tag.trim()};%`); // Check middle
      const escapedTagEnd = escapeStr(`%;${tag.trim()}`); // Check end
      const escapedTagExact = escapeStr(tag.trim()); // Check exact match if only one tag
      return ` AND (tags LIKE ${escapedTagStart} OR tags LIKE ${escapedTagMiddle} OR tags LIKE ${escapedTagEnd} OR tags = ${escapedTagExact})`;
    })
    .join('');
  // Note: A more robust solution might involve hasAll or array functions if tags are stored differently
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TerminalFilters & QueryParams;
    const {
      selectedEvents,
      selectedMarkets,
      selectedOutcomes,
      selectedStatus = 'all', // Default to 'all'
      searchTags,
      selectedTags,
      priceRange,
      changeRange,
      startDateRange,
      endDateRange,
      limit = 50, // Default limit
      offset = 0, // Default offset
      sorting = [{ id: 'pct_change_24h', desc: true }] // Default sort
    } = body;

    let whereClauses = 'WHERE 1=1'; // Start with a truthy condition

    // --- Build WHERE clauses based on filters ---
    if (selectedStatus === 'active') {
      whereClauses += ' AND status = true';
    } else if (selectedStatus === 'inactive') {
      whereClauses += ' AND status = false';
    }

    whereClauses += buildInClause('market', selectedEvents);
    whereClauses += buildInClause('sub_market', selectedMarkets);
    whereClauses += buildInClause('outcome', selectedOutcomes);

    // Price range (convert 0-100 to 0-1)
    if (priceRange) {
      const apiPriceRange: [number | null, number | null] = [
        priceRange[0] !== null ? priceRange[0] / 100 : null,
        priceRange[1] !== null ? priceRange[1] / 100 : null
      ];
      whereClauses += buildRangeClause('latest_price', apiPriceRange);
    }

    // Change range
    whereClauses += buildRangeClause('pct_change_24h', changeRange);

    // Date ranges
    whereClauses += buildDateRangeClause('startdate', startDateRange);
    whereClauses += buildDateRangeClause('enddate', endDateRange);

    // Search tags (apply across market, sub_market, outcome, tags)
    whereClauses += buildSearchClause(
      ['market', 'sub_market', 'outcome', 'tags'],
      searchTags
    );

    // Selected tags
    whereClauses += buildSelectedTagsClause(selectedTags);

    // --- Build ORDER BY clause ---
    const sortColumn = sorting[0]?.id ?? 'pct_change_24h';
    const sortDirection = sorting[0]?.desc ? 'DESC' : 'ASC';
    // Basic validation/mapping of sort columns to prevent SQL injection
    const validSortColumns: { [key: string]: string } = {
      event: 'market',
      subMarket: 'sub_market',
      status: 'status',
      startdate: 'startdate',
      enddate: 'enddate',
      tags: 'tags',
      outcome1: 'outcome', // Assuming outcome1 maps to outcome
      price1: 'latest_price', // Assuming price1 maps to latest_price
      change1: 'pct_change_24h', // Assuming change1 maps to pct_change_24h
      outcome2: 'outcome', // Need clarification if sorting applies differently
      price2: 'latest_price',
      change2: 'pct_change_24h'
    };
    const dbSortColumn = validSortColumns[sortColumn] || 'pct_change_24h';
    const orderByClause = `ORDER BY ${dbSortColumn} ${sortDirection}`;

    // --- Build LIMIT and OFFSET --- //
    const limitClause = `LIMIT ${limit}`;
    const offsetClause = `OFFSET ${offset}`;

    // --- Construct Final Queries --- //
    const selectFields = `
      token_id,
      event_id,
      icon,
      event_icon,
      slug,
      market,
      sub_market,
      outcome,
      status,
      latest_price,
      pct_change_24h,
      enddate,
      startdate,
      tags
    `;

    const dataQuery = `
      SELECT ${selectFields}
      FROM polymarket_price_changes
      ${whereClauses}
      ${orderByClause}
      ${limitClause}
      ${offsetClause}
    `;

    const countQuery = `
      SELECT count() as total_count
      FROM polymarket_price_changes
      ${whereClauses}
    `;

    // --- Execute Queries --- //
    const [dataResult, countResult] = await Promise.all([
      clickhouseClient.query({ query: dataQuery, format: 'JSONEachRow' }),
      clickhouseClient.query({ query: countQuery, format: 'JSONEachRow' })
    ]);

    const rawData: any[] = await dataResult.json();

    const countData: { total_count: number }[] = await countResult.json();
    const totalCount = countData[0]?.total_count || 0;

    // Parse tags after fetching
    const data = rawData.map((item) => ({
      ...item,
      tags: parseTags(item.tags)
      // Dates remain strings as fetched
    })) as MarketTerminalData[];

    return NextResponse.json({ data, totalCount });
  } catch (error) {
    console.error('Error running query:', error);
    // It's helpful to log the error details
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `An error occurred while fetching data: ${errorMessage}` },
      { status: 500 }
    );
  }
}
