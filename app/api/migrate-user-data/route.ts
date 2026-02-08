import { db } from '@/lib/postgres';
import {
  favoriteMarkets,
  favoriteTraders,
  favoriteTags,
  favoriteCreators,
  savedPortfolioViews,
  savedTraderViews,
  savedMarketViews,
  savedCombinedMarketViews
} from '@/lib/schemas/favorites.sql';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { oldUserId, newWalletAddress } = await req.json();

    // Validate inputs
    if (!oldUserId || !newWalletAddress) {
      return NextResponse.json(
        { error: 'Missing required fields: oldUserId and newWalletAddress' },
        { status: 400 }
      );
    }

    // Validate new wallet address format
    if (!/^0x[a-fA-F0-9]{40}$/i.test(newWalletAddress)) {
      return NextResponse.json(
        { error: 'Invalid wallet address format' },
        { status: 400 }
      );
    }

    // Normalize the old user ID (could be wallet address or Privy DID)
    const normalizedOldId = oldUserId.toLowerCase().trim();
    const normalizedNewAddress = newWalletAddress.toLowerCase();

    // Don't migrate if old and new are the same
    if (normalizedOldId === normalizedNewAddress) {
      return NextResponse.json(
        { error: 'Old and new identifiers are the same' },
        { status: 400 }
      );
    }

    let totalMigrated = 0;

    // Migrate favorite markets
    const marketsResult = await db
      .update(favoriteMarkets)
      .set({ userId: normalizedNewAddress })
      .where(eq(favoriteMarkets.userId, normalizedOldId))
      .returning();
    totalMigrated += marketsResult.length;

    // Migrate favorite traders
    const tradersResult = await db
      .update(favoriteTraders)
      .set({ userId: normalizedNewAddress })
      .where(eq(favoriteTraders.userId, normalizedOldId))
      .returning();
    totalMigrated += tradersResult.length;

    // Migrate favorite tags
    const tagsResult = await db
      .update(favoriteTags)
      .set({ userId: normalizedNewAddress })
      .where(eq(favoriteTags.userId, normalizedOldId))
      .returning();
    totalMigrated += tagsResult.length;

    // Migrate favorite creators
    const creatorsResult = await db
      .update(favoriteCreators)
      .set({ userId: normalizedNewAddress })
      .where(eq(favoriteCreators.userId, normalizedOldId))
      .returning();
    totalMigrated += creatorsResult.length;

    // Migrate saved portfolio views
    const portfolioResult = await db
      .update(savedPortfolioViews)
      .set({ userId: normalizedNewAddress })
      .where(eq(savedPortfolioViews.userId, normalizedOldId))
      .returning();
    totalMigrated += portfolioResult.length;

    // Migrate saved trader views
    const traderViewsResult = await db
      .update(savedTraderViews)
      .set({ userId: normalizedNewAddress })
      .where(eq(savedTraderViews.userId, normalizedOldId))
      .returning();
    totalMigrated += traderViewsResult.length;

    // Migrate saved market views
    const marketViewsResult = await db
      .update(savedMarketViews)
      .set({ userId: normalizedNewAddress })
      .where(eq(savedMarketViews.userId, normalizedOldId))
      .returning();
    totalMigrated += marketViewsResult.length;

    // Migrate saved combined market views
    const combinedViewsResult = await db
      .update(savedCombinedMarketViews)
      .set({ userId: normalizedNewAddress })
      .where(eq(savedCombinedMarketViews.userId, normalizedOldId))
      .returning();
    totalMigrated += combinedViewsResult.length;

    return NextResponse.json({
      success: true,
      migratedCount: totalMigrated,
      details: {
        favoriteMarkets: marketsResult.length,
        favoriteTraders: tradersResult.length,
        favoriteTags: tagsResult.length,
        favoriteCreators: creatorsResult.length,
        savedPortfolioViews: portfolioResult.length,
        savedTraderViews: traderViewsResult.length,
        savedMarketViews: marketViewsResult.length,
        savedCombinedMarketViews: combinedViewsResult.length
      }
    });
  } catch (error) {
    console.error('[Migration] Error:', error);

    // Handle unique constraint violations (data already exists for new wallet)
    if (
      error instanceof Error &&
      error.message.includes('unique constraint')
    ) {
      return NextResponse.json(
        {
          error:
            'Some data could not be migrated because it already exists for your wallet. Your existing data has been preserved.'
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to migrate user data. Please try again or contact support.' },
      { status: 500 }
    );
  }
}
