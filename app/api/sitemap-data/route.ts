import { clickhouseClient } from '@/lib/clickhouse';

interface Category {
  tag_name: string;
  count: number;
}

export async function GET() {
  try {
    // Fetch top markets by volume
    const marketsQuery = `
      SELECT event_id, title as event_title, volume
      FROM polymarket_events
      ORDER BY volume DESC
    `;

    const marketsResult = await clickhouseClient.query({
      query: marketsQuery,
      format: 'JSONEachRow'
    });

    const markets = await marketsResult.json();

    // Fetch popular tags
    const tagsQuery = `
      WITH split_tags AS (
        SELECT 
          splitByChar(';', tags) as tag_array
        FROM polymarket_events
        WHERE tags != ''
      ),
      unnested_tags AS (
        SELECT 
          trim(tag) as tag_name
        FROM split_tags
        ARRAY JOIN tag_array as tag
        WHERE tag != ''
      )
      SELECT 
        tag_name,
        count(*) as count
      FROM unnested_tags
      where tag_name != 'All'
      GROUP BY tag_name
      ORDER BY count DESC
    `;

    const tagsResult = await clickhouseClient.query({
      query: tagsQuery,
      format: 'JSONEachRow'
    });

    const tags = await tagsResult.json();

    // Fetch popular creators
    const creatorsQuery = `
      SELECT 
        creator_name,
        count(*) as market_count
      FROM polymarket_events
      WHERE creator_name != '' AND creator_name != 'None'
      GROUP BY creator_name
      ORDER BY market_count DESC
    `;

    const creatorsResult = await clickhouseClient.query({
      query: creatorsQuery,
      format: 'JSONEachRow'
    });

    const creators = await creatorsResult.json();

    return Response.json({
      markets,
      tags,
      creators,
      recentMarkets: [],
      categorizedMarkets: {}
    });
  } catch (error) {
    console.error('Error fetching sitemap data:', error);

    // Return empty data instead of fallback data
    return Response.json({
      markets: [],
      tags: [],
      creators: [],
      recentMarkets: [],
      categorizedMarkets: {}
    });
  }
}
