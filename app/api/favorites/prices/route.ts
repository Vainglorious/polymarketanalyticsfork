import { db } from '@/lib/postgres';
import { favoritePrices } from '@/lib/schemas/favorites.sql';
import { eq, and } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { userId, priceId } = await req.json();
    
    if (!userId || !priceId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await db.insert(favoritePrices).values({ userId, priceId });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Favorites] Error in POST:', error);
    return NextResponse.json(
      { error: 'Failed to add favorite price' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { userId, priceId } = await req.json();
    
    if (!userId || !priceId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await db
      .delete(favoritePrices)
      .where(
        and(
          eq(favoritePrices.userId, userId),
          eq(favoritePrices.priceId, priceId)
        )
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Favorites] Error in DELETE:', error);
    return NextResponse.json(
      { error: 'Failed to remove favorite price' },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId' },
        { status: 400 }
      );
    }
    
    const favorites = await db
      .select({ priceId: favoritePrices.priceId })
      .from(favoritePrices)
      .where(eq(favoritePrices.userId, userId));
    
    return NextResponse.json(favorites);
  } catch (error) {
    console.error('Error fetching favorite prices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch favorite prices' },
      { status: 500 }
    );
  }
} 