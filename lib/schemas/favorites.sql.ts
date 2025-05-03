import {
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  jsonb
} from 'drizzle-orm/pg-core';

export const favoriteMarkets = pgTable(
  'favorite_markets',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    marketId: text('market_id').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [uniqueIndex('unique_market_favorite').on(t.userId, t.marketId)]
);

export const favoritePrices = pgTable(
  'favorite_prices',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    priceId: text('price_id').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [uniqueIndex('unique_price_favorite').on(t.userId, t.priceId)]
);

export const favoriteTraders = pgTable(
  'favorite_traders',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    traderId: text('trader_id').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [uniqueIndex('unique_trader_favorite').on(t.userId, t.traderId)]
);

export const favoriteTags = pgTable(
  'favorite_tags',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    tagName: text('tag_name').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [uniqueIndex('unique_tag_favorite').on(t.userId, t.tagName)]
);

export const favoriteCreators = pgTable(
  'favorite_creators',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    creatorId: text('creator_id').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [uniqueIndex('unique_creator_favorite').on(t.userId, t.creatorId)]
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
  (t) => [uniqueIndex('unique_market_view').on(t.userId, t.name)]
);

export const savedCombinedMarketViews = pgTable(
  'saved_combined_market_views',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    name: text('name').notNull(),
    filters: jsonb('filters').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [uniqueIndex('unique_combined_market_view').on(t.userId, t.name)]
);

export const savedTraderViews = pgTable(
  'saved_trader_views',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    name: text('name').notNull(),
    filters: jsonb('filters').notNull(),
    createdAt: timestamp('created_at').defaultNow()
  },
  (t) => [uniqueIndex('unique_trader_view').on(t.userId, t.name)]
);

export const savedPortfolioViews = pgTable(
  'saved_portfolio_views',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    name: text('view_name').notNull(),
    traderIds: text('trader_ids').array().notNull(),
    walletAddresses: text('wallet_addresses').array().notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow()
  },
  (t) => [uniqueIndex('unique_portfolio_view').on(t.userId, t.name)]
);
