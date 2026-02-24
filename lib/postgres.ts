import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import {
  favoriteMarkets,
  favoritePrices,
  savedMarketViews
} from './schemas/favorites.sql';
import { users, emailOtps, privyUserOldCsv, loginDetails } from './schemas/users.sql';
import { subscriptions } from './schemas/subscriptions.sql';
import { payments } from './schemas/payments.sql';

const postgresUrl = process.env.GCP_POSTGRES_URL
  ? process.env.GCP_POSTGRES_URL
  : (() => {
      throw new Error('GCP_POSTGRES_URL is not defined');
    })();

const pool = new Pool({
  connectionString: postgresUrl,
  ssl: {
    rejectUnauthorized: false
  }
});

export const db = drizzle(pool, {
  schema: {
    ...favoriteMarkets,
    ...favoritePrices,
    ...savedMarketViews,
    users,
    emailOtps,
    privyUserOldCsv,
    loginDetails,
    subscriptions,
    payments
  }
});
