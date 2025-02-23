import { pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

export const userFavorites = pgTable('user_favorites', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), 
  marketId: text('market_id').notNull(),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  uniqueFavorite: uniqueIndex('unique_favorite').on(table.userId, table.marketId)
}));