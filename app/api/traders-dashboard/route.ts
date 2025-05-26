import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

// Define a type for trader data
interface TraderData {
  trader: string;
  trader_id?: string;
  trader_name: string;
  rank: number;
  total_positions: number;
  active_positions: number;
  total_current_value: number;
  overall_gain: number;
  tags?: string; // Add tags property
  [key: string]: any; // For any other properties
}

interface RequestParams {
  trader_id?: string;
}

export async function POST(request: Request) {
  try {
    const { trader_id } = await parseAndSanitizeParams(request);

    if (!trader_id) {
      return NextResponse.json(
        {
          data: [],
          error: 'trader_id is required',
          success: false
        },
        { status: 400 }
      );
    }

    const mainTraderData = await fetchTraderDataById(trader_id);
    const enrichedData = enrichTraderData(mainTraderData);

    return NextResponse.json({
      data: enrichedData,
      success: true
    });
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json(
      {
        data: [],
        error: 'An error occurred while fetching data',
        success: false
      },
      { status: 500 }
    );
  }
}

/**
 * Parse and sanitize request parameters
 */
async function parseAndSanitizeParams(
  request: Request
): Promise<RequestParams> {
  try {
    const body = await request.json();

    const trader_id =
      typeof body.trader_id === 'string'
        ? body.trader_id.replace(/['"\\]/g, '')
        : undefined;

    return {
      trader_id
    };
  } catch (error) {
    // If JSON parsing fails, return object with undefined trader_id
    return { trader_id: undefined };
  }
}

/**
 * Fetch trader data by their ID
 */
async function fetchTraderDataById(trader_id: string): Promise<TraderData[]> {
  try {
    const query = `
      SELECT *
      FROM polymarket_trader_leaderboards
      WHERE trader = {trader_id_param:String}
      and tag = 'Overall'
      LIMIT 1
    `;

    const result = await clickhouseClient.query({
      query,
      query_params: { trader_id_param: trader_id },
      format: 'JSONEachRow'
    });

    return (await result.json()) as TraderData[];
  } catch (error) {
    console.error('Error fetching trader data by ID:', error);
    return [];
  }
}

/**
 * Enrich trader data by ensuring the trader field exists
 */
function enrichTraderData(traderData: TraderData[]): TraderData[] {
  if (!Array.isArray(traderData)) {
    return [];
  }

  return traderData.map((item) => ({
    ...item,
    trader: item.trader || item.trader_id || '' // Ensure trader field is always a string
  }));
}
