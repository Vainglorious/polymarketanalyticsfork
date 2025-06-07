import { NextResponse } from 'next/server';
import { NewsArticle } from '@/utils/types';

interface NewsResponse {
  data: NewsArticle[];
  meta: {
    event: string;
    marketsCount: number;
    newsCount: number;
    query: string;
    coreTopics: string[];
    days: number;
    limit: number;
    excludeDomains: string[];
    source: string;
    minSimilarity: number;
    full: boolean;
  };
}

export async function POST(request: Request) {
  try {
    const { eventSlug } = await request.json();

    if (!eventSlug) {
      return NextResponse.json(
        { error: 'Event slug is required' },
        { status: 400 }
      );
    }

    const API_KEY = process.env.ADJ_NEWS_API_KEY;

    if (!API_KEY) {
      console.error('ADJ_NEWS_API_KEY environment variable is not set');
      return NextResponse.json(
        { error: 'News service not configured' },
        { status: 500 }
      );
    }

    const url = `https://api.data.adj.news/api/news/event/${eventSlug}?limit=5&similarity=0.9`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      console.error(
        `ADJ News API error: ${response.status} ${response.statusText}`
      );

      if (response.status === 401) {
        return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
      }

      if (response.status === 404) {
        return NextResponse.json({ data: [], meta: null }, { status: 200 });
      }

      return NextResponse.json(
        { error: 'Failed to fetch news' },
        { status: response.status }
      );
    }

    const newsData: NewsResponse = await response.json();

    return NextResponse.json({
      data: newsData.data || [],
      meta: newsData.meta || null
    });
  } catch (error) {
    console.error('Error fetching market news:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching news' },
      { status: 500 }
    );
  }
}
