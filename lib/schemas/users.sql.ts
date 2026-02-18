import {
  pgTable,
  uuid,
  text,
  timestamp,
  serial,
  integer,
  uniqueIndex,
  check
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email'),
    walletAddress: text('wallet_address'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow()
  },
  (t) => [
    uniqueIndex('unique_user_email').on(t.email),
    uniqueIndex('unique_user_wallet').on(t.walletAddress),
    check(
      'email_or_wallet_required',
      sql`${t.email} IS NOT NULL OR ${t.walletAddress} IS NOT NULL`
    )
  ]
);

export const emailOtps = pgTable(
  'email_otps',
  {
    id: serial('id').primaryKey(),
    email: text('email').notNull(),
    code: text('code').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    attempts: integer('attempts').default(0),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [uniqueIndex('unique_otp_email').on(t.email)]
);
