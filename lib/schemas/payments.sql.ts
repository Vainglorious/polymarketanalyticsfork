import {
  pgTable,
  uuid,
  text,
  timestamp,
  numeric,
  jsonb,
  index
} from 'drizzle-orm/pg-core';
import { users } from './users.sql';

export const payments = pgTable(
  'payments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    method: text('method').notNull(), // 'stripe' | 'eth'
    status: text('status').notNull(), // 'succeeded' | 'pending' | 'failed' | 'refunded'
    amount: numeric('amount', { precision: 18, scale: 8 }).notNull(),
    currency: text('currency').notNull(), // 'usd' | 'eth'

    // Stripe fields
    stripePaymentIntentId: text('stripe_payment_intent_id'),
    stripeInvoiceId: text('stripe_invoice_id'),

    // ETH fields
    ethTxHash: text('eth_tx_hash'),
    ethFromAddress: text('eth_from_address'),
    ethBlockNumber: numeric('eth_block_number'),

    // Flexible metadata
    metadata: jsonb('metadata'),

    createdAt: timestamp('created_at').defaultNow().notNull()
  },
  (t) => [
    index('payments_user_id_idx').on(t.userId),
    index('payments_stripe_pi_idx').on(t.stripePaymentIntentId),
    index('payments_eth_tx_idx').on(t.ethTxHash)
  ]
);

export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;
