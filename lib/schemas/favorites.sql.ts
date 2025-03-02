import { pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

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