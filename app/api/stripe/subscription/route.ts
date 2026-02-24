import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookie } from '@/lib/session';
import { stripe } from '@/lib/stripe-server';
import { db } from '@/lib/postgres';
import { subscriptions } from '@/lib/schemas/subscriptions.sql';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromCookie();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.sub;
    const { action } = await request.json();

    if (!action || !['cancel', 'reactivate'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Use "cancel" or "reactivate"' },
        { status: 400 }
      );
    }

    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId));

    if (!sub || !sub.stripeSubscriptionId) {
      return NextResponse.json(
        { error: 'No active Stripe subscription found' },
        { status: 404 }
      );
    }

    if (action === 'cancel') {
      await stripe.subscriptions.update(sub.stripeSubscriptionId, {
        cancel_at_period_end: true
      });

      await db
        .update(subscriptions)
        .set({ cancelAtPeriodEnd: 1, updatedAt: new Date() })
        .where(eq(subscriptions.userId, userId));
    } else {
      await stripe.subscriptions.update(sub.stripeSubscriptionId, {
        cancel_at_period_end: false
      });

      await db
        .update(subscriptions)
        .set({ cancelAtPeriodEnd: 0, updatedAt: new Date() })
        .where(eq(subscriptions.userId, userId));
    }

    return NextResponse.json({ success: true, action });
  } catch (error) {
    console.error('[Stripe] Error managing subscription:', error);
    return NextResponse.json(
      { error: 'Failed to update subscription' },
      { status: 500 }
    );
  }
}
