# Polymarket Analytics

## Stack
* App - NextJS
* Hosting - Vercel
* UI - Shadcn
* Domain - GoDaddy
* Jobs - GCP
* Data - Goldsky & Polymarket API
* Payments - Stripe + ETH (MetaMask)

## Stripe Configuration

### Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (client-side) |
| `STRIPE_SECRET_KEY` | Stripe secret key (server-side only) |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret for verifying Stripe events |
| `STRIPE_PREMIUM_MONTHLY_PRICE_ID` | Price ID for the $20/mo Premium plan |
| `STRIPE_PREMIUM_YEARLY_PRICE_ID` | Price ID for the $150/yr Premium plan |
| `NEXT_PUBLIC_STRIPE_PREMIUM_MONTHLY_PRICE_ID` | Same monthly price ID (client-side) |
| `NEXT_PUBLIC_STRIPE_PREMIUM_YEARLY_PRICE_ID` | Same yearly price ID (client-side) |

### Key Files

| File | Purpose |
|------|---------|
| `lib/stripe.ts` | Client-side Stripe loader (`loadStripe`) |
| `lib/stripe-server.ts` | Server-side Stripe instance (singleton) |
| `app/api/stripe/create-checkout/route.ts` | Creates Stripe Checkout sessions |
| `app/api/stripe/webhook/route.ts` | Handles Stripe webhook events |
| `app/api/stripe/subscription/route.ts` | Cancel / reactivate Premium subscriptions |
| `app/api/stripe/checkout-status/route.ts` | Check session status after redirect |
| `app/api/eth/verify-payment/route.ts` | Verify 1 ETH payment for Elite tier |

### Subscription Tiers

| Tier | How | Favorites |
|------|-----|-----------|
| OG | Privy signup before Jul 1, 2025 | Unlimited |
| Legacy | Privy signup Jul 1 – Dec 31, 2025 | Unlimited |
| Core | Privy signup Jan 1 – Feb 23, 2026 | Unlimited |
| Free | Default (new users) | 7 per type |
| Premium | Stripe ($20/mo or $150/yr) | Unlimited |
| Elite | 1 ETH via MetaMask | Unlimited |

### Webhook Setup

Subscribe to these 5 events in the Stripe Dashboard (or via CLI):

| Event | What it does |
|-------|-------------|
| `checkout.session.completed` | Creates/upgrades subscription to Premium after successful checkout |
| `customer.subscription.updated` | Syncs status, billing period, and cancel-at-period-end flag |
| `customer.subscription.deleted` | Downgrades user to Free tier, marks subscription expired |
| `invoice.payment_succeeded` | Records payment, updates billing period on renewal |
| `invoice.payment_failed` | Records failed payment, sets subscription to past_due |

For local development, use the Stripe CLI to forward events:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook \
  --events checkout.session.completed,customer.subscription.updated,customer.subscription.deleted,invoice.payment_succeeded,invoice.payment_failed
```

In production, configure the webhook endpoint in the Stripe Dashboard pointing to `https://<your-domain>/api/stripe/webhook` and select the 5 events listed above.

