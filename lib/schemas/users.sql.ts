import {
  pgTable,
  uuid,
  text,
  timestamp,
  serial,
  integer,
  uniqueIndex,
  index,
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

export const privyUserOldCsv = pgTable(
  'privy_user_old_csv',
  {
    id: text('id').primaryKey(), // Privy ID like cm7hirrp8...
    walletAddress: text('wallet_address'),
    email: text('email'),
    migrated: text('migrated').default('false'), // 'true' once migrated
    createdAt: timestamp('created_at', { withTimezone: true })
  },
  (t) => [
    index('privy_old_wallet_idx').on(t.walletAddress),
    index('privy_old_email_idx').on(t.email)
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

export const loginDetails = pgTable(
  'login_details',
  {
    id: serial('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    loginMethod: text('login_method').notNull(), // 'wallet' or 'email'
    loginAt: timestamp('login_at').defaultNow().notNull()
  },
  (t) => [index('login_details_user_id_idx').on(t.userId)]
);
