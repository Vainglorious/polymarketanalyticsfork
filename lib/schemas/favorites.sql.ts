import { pgTable, serial, text, timestamp, uniqueIndex, jsonb } from 'drizzle-orm/pg-core';

export const favoriteMarkets = pgTable(
  'favorite_markets', 
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    marketId: text('market_id').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [
    uniqueIndex('unique_market_favorite').on(t.userId, t.marketId)
  ]
);

export const favoritePrices = pgTable(
  'favorite_prices',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    priceId: text('price_id').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [
    uniqueIndex('unique_price_favorite').on(t.userId, t.priceId)
  ]
);

export const savedMarketViews = pgTable(
  'saved_market_views',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    name: text('name').notNull(),
    filters: jsonb('filters').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [
    uniqueIndex('unique_market_view').on(t.userId, t.name)
  ]
);