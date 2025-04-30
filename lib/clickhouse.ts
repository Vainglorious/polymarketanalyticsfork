import { createClient } from '@clickhouse/client';

const clickhouseUrl = process.env.CLICKHOUSE_URL
  ? process.env.CLICKHOUSE_URL
  : (() => {
      throw new Error('CLICKHOUSE_URL is not defined');
    })();

export const clickhouseClient = createClient({
  url: clickhouseUrl,
  username: process.env.CLICKHOUSE_USER,
  password: process.env.CLICKHOUSE_PASSWORD,
  database: process.env.CLICKHOUSE_DB
});

// Helper function to escape strings for ClickHouse queries
export const escapeStr = (
  value: string | number | null | undefined
): string => {
  if (value === null || typeof value === 'undefined') {
    return 'NULL';
  }
  if (typeof value === 'number') {
    return String(value);
  }
  // Basic escaping: replace backslash and single quote
  const escaped = value.replace(/\\/g, '\\').replace(/'/g, "\'");
  return `'${escaped}'`;
};
