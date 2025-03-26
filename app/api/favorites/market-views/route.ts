import { db } from '@/lib/postgres';
import { savedMarketViews } from '@/lib/schemas/favorites.sql';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { verifyUser } from '@/lib/privyUtils';
import { SavedMarketView } from '@/utils/types';

export async function POST(req: Request) {
  try {
    const { userId, name, filters } = await req.json();
    const token =
      req.headers.get('authorization')?.replace(/^Bearer /, '') || null;

    await verifyUser(token, userId);

    if (!userId || !name || !filters) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate filters structure
    if (
      !filters.sorting ||
      !Array.isArray(filters.sorting) ||
      typeof filters.searchQuery !== 'string' ||
      !Array.isArray(filters.selectedStatuses) ||
      !Array.isArray(filters.selectedCategories)
    ) {
      return NextResponse.json(
        { error: 'Invalid filters format' },
        { status: 400 }
      );
    }

    await db.insert(savedMarketViews).values({
      userId,
      name,
      filters: filters as SavedMarketView['filters']
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[MarketViews] Error in POST:', error);
    if (error.code === '23505') {
      // PostgreSQL duplicate key error code
      return NextResponse.json(
        { error: 'A view with this name already exists' },
        { status: 409 } // 409 Conflict
      );
    }
    return NextResponse.json(
      { error: 'Failed to save market view' },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    if (!userId) throw new Error('Missing userId');
    const token =
      req.headers.get('authorization')?.replace(/^Bearer /, '') || null;

    await verifyUser(token, userId);

    const views = await db
      .select()
      .from(savedMarketViews)
      .where(eq(savedMarketViews.userId, userId));

    // Format dates to ISO strings
    const formattedViews = views.map((view) => ({
      ...view,
      createdAt: view.createdAt?.toISOString() || null
    }));

    return NextResponse.json(formattedViews as SavedMarketView[]);
  } catch (error) {
    console.error('Error fetching market views:', error);
    return NextResponse.json(
      { error: 'Failed to fetch market views' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { viewId } = await req.json();
    const token =
      req.headers.get('authorization')?.replace(/^Bearer /, '') || null;

    // Validate viewId
    if (!viewId || isNaN(Number(viewId)) || Number(viewId) <= 0) {
      return NextResponse.json({ error: 'Invalid view ID' }, { status: 400 });
    }

    const view = await db
      .select({ userId: savedMarketViews.userId })
      .from(savedMarketViews)
      .where(eq(savedMarketViews.id, Number(viewId)))
      .limit(1);

    // Check if view exists
    if (!view[0]?.userId) {
      return NextResponse.json({ error: 'View not found' }, { status: 404 });
    }

    await verifyUser(token, view[0].userId);

    await db
      .delete(savedMarketViews)
      .where(eq(savedMarketViews.id, Number(viewId)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting market view:', error);
    return NextResponse.json(
      { error: 'Failed to delete market view' },
      { status: 500 }
    );
  }
}
