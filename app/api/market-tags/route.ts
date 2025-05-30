import { NextResponse } from 'next/server';
import { clickhouseClient } from '@/lib/clickhouse';

export async function GET() {
  try {
    // Query to get all unique tags with their event counts
    // This uses the same tag logic as the leaderboard view for consistency
    const query = `
      SELECT 
        trim(tag) AS tag, 
        count(distinct event_id) AS event_count
      FROM polymarket_events 
      ARRAY JOIN splitByChar(';', 
          CASE 
              WHEN tags = '' THEN 'Overall' 
              ELSE concat(tags, '; Overall')
          END
      ) AS tag
      WHERE tag != 'All'
      and tag != ''
      GROUP BY tag
      HAVING count(distinct event_id) > 10
      ORDER BY event_count DESC
    `;

    const result = await clickhouseClient.query({
      query,
      format: 'JSONEachRow'
    });

    const data = await result.json();

    return NextResponse.json({
      data,
      success: true
    });
  } catch (error) {
    console.error('Error fetching available tags:', error);
    return NextResponse.json(
      {
        data: [],
        error: 'An error occurred while fetching available tags',
        success: false
      },
      { status: 500 }
    );
  }
}
