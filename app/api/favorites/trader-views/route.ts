import { db } from '@/lib/postgres';
import { savedTraderViews } from '@/lib/schemas/favorites.sql';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { verifyUser } from '@/lib/privyUtils';
import { SavedTraderView } from '@/utils/types';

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
      !Array.isArray(filters.searchQuery) ||
      !Array.isArray(filters.pnlRange) ||
      !Array.isArray(filters.activePositionsRange) ||
      !Array.isArray(filters.totalWinsRange) ||
      !Array.isArray(filters.totalLossesRange) ||
      !Array.isArray(filters.winRateRange) ||
      !Array.isArray(filters.currentValueRange) ||
      !Array.isArray(filters.totalPositionsRange)
    ) {
      return NextResponse.json(
        { error: 'Invalid filters format' },
        { status: 400 }
      );
    }

    await db.insert(savedTraderViews).values({
      userId,
      name,
      filters: filters as SavedTraderView['filters']
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[TraderViews] Error in POST:', error);
    if (error.code === '23505') {
      // PostgreSQL duplicate key error code
      return NextResponse.json(
        { error: 'A view with this name already exists' },
        { status: 409 } // 409 Conflict
      );
    }
    return NextResponse.json(
      { error: 'Failed to save trader view' },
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
      .from(savedTraderViews)
      .where(eq(savedTraderViews.userId, userId));

    // Format dates to ISO strings
    const formattedViews = views.map((view) => ({
      ...view,
      createdAt: view.createdAt?.toISOString() || null
    }));

    return NextResponse.json(formattedViews as SavedTraderView[]);
  } catch (error) {
    console.error('Error fetching trader views:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trader views' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { viewId } = await req.json();
    const token =
      req.headers.get('authorization')?.replace(/^Bearer /, '') || null;

    if (!viewId) {
      return NextResponse.json({ error: 'Missing viewId' }, { status: 400 });
    }

    await db.delete(savedTraderViews).where(eq(savedTraderViews.id, viewId));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[TraderViews] Error in DELETE:', error);
    return NextResponse.json(
      { error: 'Failed to delete trader view' },
      { status: 500 }
    );
  }
}
