import { db } from '@/lib/postgres';
import { privyUserOldCsv } from '@/lib/schemas/users.sql';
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
import { eq, or } from 'drizzle-orm';

/**
 * Try to auto-migrate a user's old Privy data.
 *
 * Looks up the privy_user_old_csv table by wallet address or email.
 * If found (and not already migrated), copies all favorites/views
 * from the old Privy ID to the new UUID.
 *
 * @returns { migrated: true, privyId, count } if auto-migrated,
 *          { migrated: false } if no match found or already migrated.
 */
export async function tryAutoMigrate(
  newUserId: string,
  opts: { walletAddress?: string | null; email?: string | null }
): Promise<{ migrated: boolean; privyId?: string; count?: number }> {
  const { walletAddress, email } = opts;

  if (!walletAddress && !email) return { migrated: false };

  // Build conditions to match the old Privy user
  const conditions = [];
  if (walletAddress) {
    conditions.push(eq(privyUserOldCsv.walletAddress, walletAddress.toLowerCase()));
  }
  if (email) {
    conditions.push(eq(privyUserOldCsv.email, email.toLowerCase()));
  }

  const [oldUser] = await db
    .select()
    .from(privyUserOldCsv)
    .where(conditions.length === 1 ? conditions[0] : or(...conditions))
    .limit(1);

  if (!oldUser || oldUser.migrated === 'true') {
    return { migrated: false };
  }

  const privyId = oldUser.id;

  // The favorites tables store user_id as the Privy ID (like "cm7hirrp8...")
  // We need to check both the raw ID and with "did:privy:" prefix
  const oldIds = [privyId, `did:privy:${privyId}`];

  let totalCopied = 0;

  for (const oldId of oldIds) {
    totalCopied += await copyFavorites(favoriteMarkets, 'marketId', oldId, newUserId);
    totalCopied += await copyFavorites(favoriteTraders, 'traderId', oldId, newUserId);
    totalCopied += await copyFavorites(favoriteTags, 'tagName', oldId, newUserId);
    totalCopied += await copyFavorites(favoriteCreators, 'creatorId', oldId, newUserId);
    totalCopied += await copyPortfolioViews(oldId, newUserId);
    totalCopied += await copySavedViews(savedMarketViews, oldId, newUserId);
    totalCopied += await copySavedViews(savedCombinedMarketViews, oldId, newUserId);
    totalCopied += await copySavedViews(savedTraderViews, oldId, newUserId);
  }

  // Mark as migrated
  await db
    .update(privyUserOldCsv)
    .set({ migrated: 'true' })
    .where(eq(privyUserOldCsv.id, privyId));

  return { migrated: true, privyId, count: totalCopied };
}

// --- Helper functions (same logic as migrate-user-data/route.ts) ---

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
