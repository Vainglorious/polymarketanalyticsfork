import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export async function GET() {
  try {
    // Query to get all unique tags from polymarket_trader_tags
    const query = `
      WITH all_tags AS (
        SELECT 
          tags
        FROM 
          polymarket_trader_tags 
        WHERE 
          tags != ''
      ),
      
      split_tags AS (
        SELECT 
          splitByChar(';', tags) AS tag_array
        FROM 
          all_tags
      ),
      
      unnested_tags AS (
        SELECT 
          trim(tag) AS tag
        FROM 
          split_tags
        ARRAY JOIN 
          tag_array AS tag
        WHERE 
          tag != ''
      )
      
      SELECT 
        DISTINCT tag
      FROM 
        unnested_tags
      ORDER BY 
        tag ASC
    `;

    const result = await clickhouseClient.query({
      query,
      format: 'JSONEachRow'
    });

    const data = await result.json();
    return NextResponse.json({ data });
  } catch (error) {
    console.error('Error fetching unique trader tags:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { error: 'Failed to fetch unique trader tags', details: errorMessage },
      { status: 500 }
    );
  }
}
