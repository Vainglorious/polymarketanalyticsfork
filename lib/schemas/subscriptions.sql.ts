import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  uniqueIndex,
  index
} from 'drizzle-orm/pg-core';
import { users } from './users.sql';

export const subscriptions = pgTable(
  'subscriptions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tier: text('tier').notNull().default('free'), // 'free' | 'premium' | 'elite'
    status: text('status').notNull().default('active'), // 'active' | 'canceled' | 'past_due' | 'expired'
    billingInterval: text('billing_interval'), // 'month' | 'year' | 'lifetime'

    // Stripe fields (null for free/elite)
    stripeCustomerId: text('stripe_customer_id'),
    stripeSubscriptionId: text('stripe_subscription_id'),
    stripePriceId: text('stripe_price_id'),

    // ETH fields (null for free/premium)
    ethTxHash: text('eth_tx_hash'),
    ethWalletAddress: text('eth_wallet_address'),

    // Billing period
    currentPeriodStart: timestamp('current_period_start'),
    currentPeriodEnd: timestamp('current_period_end'),
    cancelAtPeriodEnd: integer('cancel_at_period_end').default(0), // 0=false, 1=true

    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull()
  },
  (t) => [
    uniqueIndex('unique_subscription_user').on(t.userId),
    index('subscription_stripe_customer_idx').on(t.stripeCustomerId),
    index('subscription_stripe_sub_idx').on(t.stripeSubscriptionId)
  ]
);

export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;
