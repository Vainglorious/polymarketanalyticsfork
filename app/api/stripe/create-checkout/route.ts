import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookie } from '@/lib/session';
import { stripe } from '@/lib/stripe-server';
import { db } from '@/lib/postgres';
import { subscriptions } from '@/lib/schemas/subscriptions.sql';
import { users } from '@/lib/schemas/users.sql';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromCookie();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.sub;
    const { priceId } = await request.json();

    if (!priceId) {
      return NextResponse.json(
        { error: 'Missing priceId' },
        { status: 400 }
      );
    }

    // Validate the priceId is one of our known prices
    const validPriceIds = [
      process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID,
      process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID
    ];
    if (!validPriceIds.includes(priceId)) {
      return NextResponse.json(
        { error: 'Invalid price ID' },
        { status: 400 }
      );
    }

    // Check if user already has an active premium/elite subscription
    const [existingSub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId));

    if (existingSub?.tier === 'elite' && existingSub?.status === 'active') {
      return NextResponse.json(
        { error: 'You already have an Elite subscription' },
        { status: 400 }
      );
    }

    if (
      existingSub?.tier === 'premium' &&
      existingSub?.status === 'active' &&
      existingSub?.cancelAtPeriodEnd === 0
    ) {
      return NextResponse.json(
        { error: 'You already have an active Premium subscription' },
        { status: 400 }
      );
    }

    // Get or create Stripe customer
    let stripeCustomerId = existingSub?.stripeCustomerId;

    if (!stripeCustomerId) {
      // Get user email for Stripe customer
      const [user] = await db
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, userId));

      const customer = await stripe.customers.create({
        email: user?.email || undefined,
        metadata: { userId }
      });
      stripeCustomerId = customer.id;

      // Upsert the customer ID
      if (existingSub) {
        await db
          .update(subscriptions)
          .set({ stripeCustomerId, updatedAt: new Date() })
          .where(eq(subscriptions.userId, userId));
      } else {
        await db.insert(subscriptions).values({
          userId,
          tier: 'free',
          status: 'active',
          stripeCustomerId
        });
      }
    }

    // Determine billing interval from priceId
    const billingInterval =
      priceId === process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID ? 'year' : 'month';

    const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    // Create Checkout Session with embedded mode
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'subscription',
      ui_mode: 'embedded',
      customer: stripeCustomerId,
      line_items: [{ price: priceId, quantity: 1 }],
      return_url: `${origin}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      metadata: { userId, billingInterval }
    });

    return NextResponse.json({ clientSecret: checkoutSession.client_secret });
  } catch (error) {
    console.error('[Stripe] Error creating checkout:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
