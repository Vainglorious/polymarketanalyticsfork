import type { Config } from 'drizzle-kit';

export default {
    schema: "./src/**/*.sql.ts", // Dax's favourite
    out: './drizzle/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.GCP_POSTGRES_URL!,
    ssl: true
    }
} satisfies Config;