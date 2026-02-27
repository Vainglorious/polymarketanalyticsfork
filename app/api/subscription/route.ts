import { NextResponse } from 'next/server';
import { getSessionFromCookie } from '@/lib/session';
import { db } from '@/lib/postgres';
import { subscriptions } from '@/lib/schemas/subscriptions.sql';
import { eq } from 'drizzle-orm';
import { TIER_LIMITS } from '@/lib/subscription';
import type { Tier } from '@/lib/subscription';

export async function GET() {
  try {
    const session = await getSessionFromCookie();
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = session.sub;
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId));

    if (!sub) {
      return NextResponse.json({
        tier: 'free',
        status: 'active',
        limits: TIER_LIMITS.free
      });
    }

    const tier = (sub.tier as Tier) || 'free';
    // Date-based tiers (og/legacy/core) and elite are permanent — always active
    const permanentTiers = ['og', 'legacy', 'core', 'elite'];
    const effectiveTier =
      sub.status === 'active' || permanentTiers.includes(tier) ? tier : 'free';

    return NextResponse.json({
      tier: effectiveTier,
      status: sub.status,
      limits: TIER_LIMITS[effectiveTier],
      billingInterval: sub.billingInterval,
      currentPeriodEnd: sub.currentPeriodEnd?.toISOString(),
      cancelAtPeriodEnd: sub.cancelAtPeriodEnd === 1
    });
  } catch (error) {
    console.error('[Subscription] Error fetching subscription:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscription' },
      { status: 500 }
    );
  }
}
