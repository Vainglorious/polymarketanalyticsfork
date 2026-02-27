import { db } from '@/lib/postgres';
import { subscriptions } from '@/lib/schemas/subscriptions.sql';
import { eq, sql } from 'drizzle-orm';
import type { Tier } from '@/lib/subscription';
import type { PgTable, PgColumn } from 'drizzle-orm/pg-core';

export async function getUserTier(userId: string): Promise<Tier> {
  const [sub] = await db
    .select({ tier: subscriptions.tier, status: subscriptions.status })
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));

  const permanentTiers = ['og', 'legacy', 'core', 'elite'];
  if (!sub || (sub.status !== 'active' && !permanentTiers.includes(sub.tier))) return 'free';
  return sub.tier as Tier;
}

export async function checkFavoriteLimit(
  userId: string,
  favoriteTable: PgTable,
  userIdColumn: PgColumn
): Promise<{ allowed: boolean; currentCount: number; maxCount: number }> {
  const tier = await getUserTier(userId);
  const maxCount = tier === 'free' ? 7 : -1;

  if (maxCount === -1) return { allowed: true, currentCount: 0, maxCount: -1 };

  const result = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(favoriteTable)
    .where(eq(userIdColumn, userId));

  const currentCount = result[0]?.count ?? 0;

  return {
    allowed: currentCount < maxCount,
    currentCount,
    maxCount
  };
}
