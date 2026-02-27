import { db } from '@/lib/postgres';
import { privyUserOldCsv } from '@/lib/schemas/users.sql';
import { subscriptions } from '@/lib/schemas/subscriptions.sql';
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
import { getTierFromPrivyDate } from '@/lib/subscription';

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

  console.log('[AutoMigrate] Starting for user:', newUserId, { walletAddress, email });

  if (!walletAddress && !email) {
    console.log('[AutoMigrate] No wallet or email provided, skipping');
    return { migrated: false };
  }

  // Build conditions to match the old Privy user
  const conditions = [];
  if (walletAddress) {
    conditions.push(eq(privyUserOldCsv.walletAddress, walletAddress.toLowerCase()));
  }
  if (email) {
    conditions.push(eq(privyUserOldCsv.email, email.toLowerCase()));
  }

  console.log('[AutoMigrate] Looking up privy_user_old_csv with', {
    walletAddress: walletAddress?.toLowerCase(),
    email: email?.toLowerCase()
  });

  const [oldUser] = await db
    .select()
    .from(privyUserOldCsv)
    .where(conditions.length === 1 ? conditions[0] : or(...conditions))
    .limit(1);

  if (!oldUser) {
    console.log('[AutoMigrate] No matching old user found');
    return { migrated: false };
  }

  console.log('[AutoMigrate] Found old user:', {
    privyId: oldUser.id,
    walletAddress: oldUser.walletAddress,
    email: oldUser.email,
    migrated: oldUser.migrated
  });

  if (oldUser.migrated === 'true') {
    console.log('[AutoMigrate] Old user already migrated, skipping copy');
    return { migrated: true, privyId: oldUser.id, count: 0 };
  }

  const privyId = oldUser.id;

  // The favorites tables store user_id as the Privy ID (like "cm7hirrp8...")
  // We need to check both the raw ID and with "did:privy:" prefix
  const oldIds = [privyId, `did:privy:${privyId}`];

  console.log('[AutoMigrate] Copying data from old IDs:', oldIds, '→ new user:', newUserId);

  let totalCopied = 0;

  for (const oldId of oldIds) {
    const marketsCount = await copyFavorites(favoriteMarkets, 'marketId', oldId, newUserId);
    console.log(`[AutoMigrate] favoriteMarkets (oldId=${oldId}): copied ${marketsCount}`);
    totalCopied += marketsCount;

    const tradersCount = await copyFavorites(favoriteTraders, 'traderId', oldId, newUserId);
    console.log(`[AutoMigrate] favoriteTraders (oldId=${oldId}): copied ${tradersCount}`);
    totalCopied += tradersCount;

    const tagsCount = await copyFavorites(favoriteTags, 'tagName', oldId, newUserId);
    console.log(`[AutoMigrate] favoriteTags (oldId=${oldId}): copied ${tagsCount}`);
    totalCopied += tagsCount;

    const creatorsCount = await copyFavorites(favoriteCreators, 'creatorId', oldId, newUserId);
    console.log(`[AutoMigrate] favoriteCreators (oldId=${oldId}): copied ${creatorsCount}`);
    totalCopied += creatorsCount;

    const portfolioCount = await copyPortfolioViews(oldId, newUserId);
    console.log(`[AutoMigrate] savedPortfolioViews (oldId=${oldId}): copied ${portfolioCount}`);
    totalCopied += portfolioCount;

    const marketViewsCount = await copySavedViews(savedMarketViews, oldId, newUserId);
    console.log(`[AutoMigrate] savedMarketViews (oldId=${oldId}): copied ${marketViewsCount}`);
    totalCopied += marketViewsCount;

    const combinedViewsCount = await copySavedViews(savedCombinedMarketViews, oldId, newUserId);
    console.log(`[AutoMigrate] savedCombinedMarketViews (oldId=${oldId}): copied ${combinedViewsCount}`);
    totalCopied += combinedViewsCount;

    const traderViewsCount = await copySavedViews(savedTraderViews, oldId, newUserId);
    console.log(`[AutoMigrate] savedTraderViews (oldId=${oldId}): copied ${traderViewsCount}`);
    totalCopied += traderViewsCount;
  }

  console.log('[AutoMigrate] Total items copied:', totalCopied);

  // Mark as migrated
  await db
    .update(privyUserOldCsv)
    .set({ migrated: 'true' })
    .where(eq(privyUserOldCsv.id, privyId));

  console.log('[AutoMigrate] Marked old user as migrated. Done.');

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

  console.log(`[AutoMigrate]   Found ${rows.length} rows for oldId=${oldUserId} in ${valueKey} table`);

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
    } catch (err) {
      console.error(`[AutoMigrate]   Error copying ${valueKey} row:`, err);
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

  console.log(`[AutoMigrate]   Found ${rows.length} saved views for oldId=${oldUserId}`);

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
    } catch (err) {
      console.error(`[AutoMigrate]   Error copying saved view "${row.name}":`, err);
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

  console.log(`[AutoMigrate]   Found ${rows.length} portfolio views for oldId=${oldUserId}`);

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
    } catch (err) {
      console.error(`[AutoMigrate]   Error copying portfolio view "${row.name}":`, err);
    }
  }
  return copied;
}

/**
 * Assign a date-based tier (OG/Legacy/Core/Free) from the old Privy CSV.
 *
 * Looks up privy_user_old_csv by wallet/email, determines the tier from
 * created_at, and inserts a subscription record with ON CONFLICT DO NOTHING
 * so existing paid tiers (Premium/Elite) are never overwritten.
 */
export async function assignTierFromPrivy(
  userId: string,
  opts: { walletAddress?: string | null; email?: string | null }
): Promise<{ tier: string | null }> {
  const { walletAddress, email } = opts;

  if (!walletAddress && !email) return { tier: null };

  const conditions = [];
  if (walletAddress) {
    conditions.push(eq(privyUserOldCsv.walletAddress, walletAddress.toLowerCase()));
  }
  if (email) {
    conditions.push(eq(privyUserOldCsv.email, email.toLowerCase()));
  }

  const [oldUser] = await db
    .select({ createdAt: privyUserOldCsv.createdAt })
    .from(privyUserOldCsv)
    .where(conditions.length === 1 ? conditions[0] : or(...conditions))
    .limit(1);

  if (!oldUser?.createdAt) return { tier: null };

  const tier = getTierFromPrivyDate(oldUser.createdAt);

  // INSERT … ON CONFLICT DO NOTHING — never overwrites existing subscriptions
  await db
    .insert(subscriptions)
    .values({
      userId,
      tier,
      status: 'active',
      billingInterval: 'lifetime'
    })
    .onConflictDoNothing();

  console.log(`[TierAssign] Assigned tier=${tier} for user=${userId}`);
  return { tier };
}
