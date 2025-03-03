import { db } from '@/lib/postgres';
import { savedMarketViews } from '@/lib/schemas/favorites.sql';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { verifyUser } from '@/lib/privyUtils';

export async function POST(req: Request) {
  try {
    const { userId, name, filters } = await req.json();
    const token = req.headers.get('authorization')?.replace(/^Bearer /, '') || null;
    
    await verifyUser(token, userId);
    
    if (!userId || !name || !filters) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await db.insert(savedMarketViews).values({ userId, name, filters });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[MarketViews] Error in POST:', error);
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
    const token = req.headers.get('authorization')?.replace(/^Bearer /, '') || null;
    
    await verifyUser(token, userId);
    
    const views = await db
      .select()
      .from(savedMarketViews)
      .where(eq(savedMarketViews.userId, userId));
    
    return NextResponse.json(views);
  } catch (error) {
    console.error('Error fetching market views:', error);
    return NextResponse.json(
      { error: 'Failed to fetch market views' },
      { status: 500 }
    );
  }
} 


export async function DELETE(req: Request, { params }: { params: { id: string } }) {
    try {
      const token = req.headers.get('authorization')?.replace(/^Bearer /, '') || null;
      const viewId = Number(params.id);
      
      const view = await db
        .select({ userId: savedMarketViews.userId })
        .from(savedMarketViews)
        .where(eq(savedMarketViews.id, viewId))
        .limit(1);
      
      if (!view[0]?.userId) throw new Error('View not found');
      
      await verifyUser(token, view[0].userId);
      
      await db
        .delete(savedMarketViews)
        .where(eq(savedMarketViews.id, viewId));
  
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error('Error deleting market view:', error);
      return NextResponse.json(
        { error: 'Failed to delete market view' },
        { status: 500 }
      );
    }
  }