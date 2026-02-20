/**
 * Import old Privy users CSV into privy_user_old_csv table.
 *
 * Usage:
 *   npx tsx scripts/import-privy-users.ts path/to/users.csv
 */

import { Pool } from 'pg';
import { createReadStream } from 'fs';
import { createInterface } from 'readline';
import { existsSync } from 'fs';

const csvPath = process.argv[2];
if (!csvPath) {
  console.error('Usage: npx tsx scripts/import-privy-users.ts <csv-file>');
  process.exit(1);
}

if (!existsSync(csvPath)) {
  console.error(`File not found: ${csvPath}`);
  process.exit(1);
}

console.log(`CSV file: ${csvPath}`);

const postgresUrl = process.env.GCP_POSTGRES_URL;
if (!postgresUrl) {
  console.error('Error: GCP_POSTGRES_URL is not defined');
  process.exit(1);
}

console.log('Connecting to database...');

const pool = new Pool({
  connectionString: postgresUrl,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000
});

async function importCsv() {
  let client;
  try {
    client = await pool.connect();
  } catch (err) {
    console.error('Failed to connect to database:', err);
    process.exit(1);
  }

  console.log('Connected. Starting import...');

  const rl = createInterface({
    input: createReadStream(csvPath),
    crlfDelay: Infinity
  });

  let lineNum = 0;
  let imported = 0;
  let skipped = 0;

  try {
    await client.query('BEGIN');

    for await (const line of rl) {
      lineNum++;
      if (lineNum === 1) {
        console.log('Header skipped. Processing rows...');
        continue;
      }

      const cols = line.split('\t');
      const id = cols[0]?.trim();
      const walletAddress = cols[5]?.trim() || null;
      const email = cols[10]?.trim().toLowerCase() || null;

      if (!id) {
        skipped++;
        continue;
      }

      const normalizedWallet = walletAddress
        ? walletAddress.toLowerCase()
        : null;

      await client.query(
        `INSERT INTO privy_user_old_csv (id, wallet_address, email)
         VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET
           wallet_address = COALESCE(EXCLUDED.wallet_address, privy_user_old_csv.wallet_address),
           email = COALESCE(EXCLUDED.email, privy_user_old_csv.email)`,
        [id, normalizedWallet, email]
      );
      imported++;

      if (imported % 1000 === 0) {
        console.log(`  Processed ${imported} rows...`);
      }
    }

    await client.query('COMMIT');
    console.log(
      `\nImport complete: ${imported} imported, ${skipped} skipped (total lines: ${lineNum - 1})`
    );
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Import failed at line', lineNum, '- rolled back:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

importCsv();
