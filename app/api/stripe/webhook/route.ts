import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe-server';
import { db } from '@/lib/postgres';
import { subscriptions } from '@/lib/schemas/subscriptions.sql';
import { payments } from '@/lib/schemas/payments.sql';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

/** Safely parse a Stripe timestamp (unix seconds or ISO string) into a Date. */
function safeDate(value: any): Date | null {
  if (!value) return null;
  // Stripe may return unix seconds (number) or an ISO string
  if (typeof value === 'number') return new Date(value * 1000);
  if (typeof value === 'string') return new Date(value);
  return null;
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = request.headers.get('stripe-signature');

  if (!sig) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('[Stripe Webhook] Signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutComplete(event.data.object);
        break;
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object);
        break;
      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;
    }
  } catch (err) {
    console.error(`[Stripe Webhook] Error handling ${event.type}:`, err);
    // Return 200 anyway to prevent Stripe from retrying
  }

  return NextResponse.json({ received: true });
}

// Use `any` for webhook event objects since Stripe SDK v20 types
// don't always match the raw webhook payload shape exactly.

async function handleCheckoutComplete(session: any) {
  const userId = session.metadata?.userId;
  if (!userId) {
    console.error('[Stripe Webhook] No userId in checkout session metadata');
    return;
  }

  const stripeSubscriptionId = session.subscription as string;
  if (!stripeSubscriptionId) return;

  // Retrieve the full subscription to get period dates
  const stripeSub: any = await stripe.subscriptions.retrieve(
    stripeSubscriptionId
  );
  const billingInterval = session.metadata?.billingInterval || 'month';

  console.log('[Stripe Webhook] Subscription data keys:', Object.keys(stripeSub));
  console.log('[Stripe Webhook] current_period_start:', stripeSub.current_period_start);
  console.log('[Stripe Webhook] current_period_end:', stripeSub.current_period_end);

  const now = new Date();
  const periodStart = safeDate(stripeSub.current_period_start) || now;
  const periodEnd = safeDate(stripeSub.current_period_end) || now;
  const priceId = stripeSub.items?.data?.[0]?.price?.id || null;

  await db
    .insert(subscriptions)
    .values({
      userId,
      tier: 'premium',
      status: 'active',
      billingInterval,
      stripeCustomerId: session.customer as string,
      stripeSubscriptionId,
      stripePriceId: priceId,
      currentPeriodStart: periodStart,
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: 0,
      createdAt: now,
      updatedAt: now
    })
    .onConflictDoUpdate({
      target: subscriptions.userId,
      set: {
        tier: 'premium',
        status: 'active',
        billingInterval,
        stripeCustomerId: session.customer as string,
        stripeSubscriptionId,
        stripePriceId: priceId,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: 0,
        updatedAt: now
      }
    });

  // Record the payment
  const invoice = stripeSub.latest_invoice;
  const invoiceId = typeof invoice === 'string' ? invoice : invoice?.id;

  await db.insert(payments).values({
    userId,
    method: 'stripe',
    status: 'succeeded',
    amount: String((session.amount_total || 0) / 100),
    currency: session.currency || 'usd',
    stripeInvoiceId: invoiceId || null,
    metadata: {
      tier: 'premium',
      billingInterval,
      checkoutSessionId: session.id
    }
  });
}

async function handleSubscriptionUpdated(sub: any) {
  const stripeSubId = sub.id;

  // Map Stripe status to our status
  const statusMap: Record<string, string> = {
    active: 'active',
    past_due: 'past_due',
    canceled: 'canceled',
    incomplete: 'expired',
    incomplete_expired: 'expired',
    trialing: 'active',
    unpaid: 'past_due',
    paused: 'canceled'
  };

  const status = statusMap[sub.status] || 'active';

  await db
    .update(subscriptions)
    .set({
      status,
      stripePriceId: sub.items?.data?.[0]?.price?.id || null,
      currentPeriodStart: safeDate(sub.current_period_start),
      currentPeriodEnd: safeDate(sub.current_period_end),
      cancelAtPeriodEnd: sub.cancel_at_period_end ? 1 : 0,
      updatedAt: new Date()
    })
    .where(eq(subscriptions.stripeSubscriptionId, stripeSubId));
}

async function handleSubscriptionDeleted(sub: any) {
  await db
    .update(subscriptions)
    .set({
      tier: 'free',
      status: 'expired',
      cancelAtPeriodEnd: 0,
      updatedAt: new Date()
    })
    .where(eq(subscriptions.stripeSubscriptionId, sub.id));
}

async function handleInvoicePaymentSucceeded(invoice: any) {
  const stripeSubId = invoice.subscription as string;
  if (!stripeSubId) return;

  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.stripeSubscriptionId, stripeSubId));

  if (!sub) return;

  // Record payment
  await db.insert(payments).values({
    userId: sub.userId,
    method: 'stripe',
    status: 'succeeded',
    amount: String((invoice.amount_paid || 0) / 100),
    currency: invoice.currency || 'usd',
    stripePaymentIntentId: invoice.payment_intent as string,
    stripeInvoiceId: invoice.id,
    metadata: { tier: 'premium', type: 'renewal' }
  });

  // Update subscription period
  const stripeSub: any = await stripe.subscriptions.retrieve(stripeSubId);
  await db
    .update(subscriptions)
    .set({
      status: 'active',
      currentPeriodStart: safeDate(stripeSub.current_period_start),
      currentPeriodEnd: safeDate(stripeSub.current_period_end),
      updatedAt: new Date()
    })
    .where(eq(subscriptions.stripeSubscriptionId, stripeSubId));
}

async function handleInvoicePaymentFailed(invoice: any) {
  const stripeSubId = invoice.subscription as string;
  if (!stripeSubId) return;

  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.stripeSubscriptionId, stripeSubId));

  if (!sub) return;

  // Record failed payment
  await db.insert(payments).values({
    userId: sub.userId,
    method: 'stripe',
    status: 'failed',
    amount: String((invoice.amount_due || 0) / 100),
    currency: invoice.currency || 'usd',
    stripePaymentIntentId: invoice.payment_intent as string,
    stripeInvoiceId: invoice.id,
    metadata: { tier: 'premium', type: 'renewal_failed' }
  });

  // Update subscription status
  await db
    .update(subscriptions)
    .set({ status: 'past_due', updatedAt: new Date() })
    .where(eq(subscriptions.stripeSubscriptionId, stripeSubId));
}
