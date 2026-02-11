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

/**
 * Copy rows from oldUserId to newUserId for a given table.
 * Selects old rows, re-inserts them with the new userId.
 * ON CONFLICT DO NOTHING ensures:
 * - Old data is preserved (never deleted)
 * - Duplicates are silently skipped
 */
async function copyFavorites(
  table: typeof favoriteMarkets | typeof favoriteTraders | typeof favoriteTags | typeof favoriteCreators,
  valueKey: 'marketId' | 'traderId' | 'tagName' | 'creatorId',
  oldUserId: string,
  newUserId: string
): Promise<number> {
  const rows = await db.select().from(table).where(eq(table.userId, oldUserId));
  if (rows.length === 0) return 0;

  let copied = 0;
  for (const row of rows) {
    try {
      const result = await db
        .insert(table)
        .values({
          userId: newUserId,
          [valueKey]: (row as any)[valueKey]
        } as any)
        .onConflictDoNothing()
        .returning();
      copied += result.length;
    } catch {
      // Skip on any error
    }
  }
  return copied;
}

async function copySavedViews(
  table: typeof savedMarketViews | typeof savedCombinedMarketViews | typeof savedTraderViews,
  oldUserId: string,
  newUserId: string
): Promise<number> {
  const rows = await db.select().from(table).where(eq(table.userId, oldUserId));
  if (rows.length === 0) return 0;

  let copied = 0;
  for (const row of rows) {
    try {
      const result = await db
        .insert(table)
        .values({
          userId: newUserId,
          name: row.name,
          filters: row.filters
        })
        .onConflictDoNothing()
        .returning();
      copied += result.length;
    } catch {
      // Skip on any error
    }
  }
  return copied;
}

async function copyPortfolioViews(
  oldUserId: string,
  newUserId: string
): Promise<number> {
  const rows = await db
    .select()
    .from(savedPortfolioViews)
    .where(eq(savedPortfolioViews.userId, oldUserId));
  if (rows.length === 0) return 0;

  let copied = 0;
  for (const row of rows) {
    try {
      const result = await db
        .insert(savedPortfolioViews)
        .values({
          userId: newUserId,
          name: row.name,
          traderIds: row.traderIds,
          walletAddresses: row.walletAddresses
        })
        .onConflictDoNothing()
        .returning();
      copied += result.length;
    } catch {
      // Skip on any error
    }
  }
  return copied;
}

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

    // Normalize old ID (Privy DIDs are case-insensitive)
    // Keep new wallet address as-is (checksummed format matches how the app stores data)
    const normalizedOldId = oldUserId.toLowerCase().trim();
    const normalizedNewAddress = newWalletAddress;

    // Don't migrate if old and new are the same
    if (normalizedOldId === normalizedNewAddress.toLowerCase()) {
      return NextResponse.json(
        { error: 'Old and new identifiers are the same' },
        { status: 400 }
      );
    }

    // Copy data from old user to new wallet (old data remains intact)
    const marketsCount = await copyFavorites(
      favoriteMarkets,
      'marketId',
      normalizedOldId,
      normalizedNewAddress
    );

    const tradersCount = await copyFavorites(
      favoriteTraders,
      'traderId',
      normalizedOldId,
      normalizedNewAddress
    );

    const tagsCount = await copyFavorites(
      favoriteTags,
      'tagName',
      normalizedOldId,
      normalizedNewAddress
    );

    const creatorsCount = await copyFavorites(
      favoriteCreators,
      'creatorId',
      normalizedOldId,
      normalizedNewAddress
    );

    const portfolioCount = await copyPortfolioViews(
      normalizedOldId,
      normalizedNewAddress
    );

    const traderViewsCount = await copySavedViews(
      savedTraderViews,
      normalizedOldId,
      normalizedNewAddress
    );

    const marketViewsCount = await copySavedViews(
      savedMarketViews,
      normalizedOldId,
      normalizedNewAddress
    );

    const combinedViewsCount = await copySavedViews(
      savedCombinedMarketViews,
      normalizedOldId,
      normalizedNewAddress
    );

    const totalMigrated =
      marketsCount +
      tradersCount +
      tagsCount +
      creatorsCount +
      portfolioCount +
      traderViewsCount +
      marketViewsCount +
      combinedViewsCount;

    return NextResponse.json({
      success: true,
      migratedCount: totalMigrated,
      details: {
        favoriteMarkets: marketsCount,
        favoriteTraders: tradersCount,
        favoriteTags: tagsCount,
        favoriteCreators: creatorsCount,
        savedPortfolioViews: portfolioCount,
        savedTraderViews: traderViewsCount,
        savedMarketViews: marketViewsCount,
        savedCombinedMarketViews: combinedViewsCount
      }
    });
  } catch (error) {
    console.error('[Migration] Error:', error);

    return NextResponse.json(
      { error: 'Failed to migrate user data. Please try again or contact support.' },
      { status: 500 }
    );
  }
}
