import type { Config } from 'drizzle-kit';

export default {
    schema: './lib/schemas/*sql.ts',
    out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.GCP_POSTGRES_URL!,
    ssl: true
    }
} satisfies Config;