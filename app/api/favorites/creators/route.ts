import { db } from '@/lib/postgres';
import { favoriteCreators } from '@/lib/schemas/favorites.sql';
import { eq, and } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { verifyUser } from '@/lib/authUtils';
import { checkFavoriteLimit } from '@/lib/subscription-helpers';

export async function POST(req: Request) {
  try {
    const { userId, creatorId } = await req.json();
    const token =
      req.headers.get('authorization')?.replace(/^Bearer /, '') || null;

    await verifyUser(token, userId);

    if (!userId || !creatorId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check favorite limit for free tier
    const limitCheck = await checkFavoriteLimit(userId, favoriteCreators, favoriteCreators.userId);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          error: 'FAVORITE_LIMIT_REACHED',
          message: `Free tier is limited to ${limitCheck.maxCount} favorites per type. Upgrade to Premium or Elite for unlimited favorites.`,
          currentCount: limitCheck.currentCount,
          maxCount: limitCheck.maxCount,
          upgradeUrl: '/pricing'
        },
        { status: 403 }
      );
    }

    await db.insert(favoriteCreators).values({ userId, creatorId });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Favorites] Error in POST:', error);
    return NextResponse.json(
      { error: 'Failed to add favorite creator' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { userId, creatorId } = await req.json();
    const token =
      req.headers.get('authorization')?.replace(/^Bearer /, '') || null;

    await verifyUser(token, userId);

    if (!userId || !creatorId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await db
      .delete(favoriteCreators)
      .where(
        and(
          eq(favoriteCreators.userId, userId),
          eq(favoriteCreators.creatorId, creatorId)
        )
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Favorites] Error in DELETE:', error);
    return NextResponse.json(
      { error: 'Failed to remove favorite creator' },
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

    const favorites = await db
      .select({ creatorId: favoriteCreators.creatorId })
      .from(favoriteCreators)
      .where(eq(favoriteCreators.userId, userId));

    return NextResponse.json(favorites);
  } catch (error) {
    console.error('Error fetching favorite creators:', error);
    return NextResponse.json(
      { error: 'Failed to fetch favorite creators' },
      { status: 500 }
    );
  }
}
