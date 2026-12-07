import { readFileSync } from 'node:fs';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

const { PGHOST, PGDATABASE, PGUSER, COUNT_RDS_EXPECTED_HOST, COUNT_PG_CA_FILE } = process.env;
if (!PGHOST || PGHOST !== COUNT_RDS_EXPECTED_HOST || !PGHOST.endsWith('.us-east-2.rds.amazonaws.com') ||
    PGDATABASE !== 'countdb' || PGUSER !== 'countadmin' || !COUNT_PG_CA_FILE) {
  throw new Error('Refusing migration: the intended RDS target or verified TLS is not configured');
}

const ca = readFileSync(COUNT_PG_CA_FILE, 'utf8');
if (!ca.trim()) throw new Error('RDS CA bundle is empty');
const pool = new pg.Pool({ ssl: { ca, rejectUnauthorized: true } });

try {
  const identity = await pool.query(`
    SELECT current_database() AS database, current_user AS username,
      (SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid()) AS encrypted
  `);
  if (identity.rows[0].database !== 'countdb' || identity.rows[0].username !== 'countadmin' ||
      identity.rows[0].encrypted !== true) {
    throw new Error('Refusing migration: unexpected database identity or unencrypted connection');
  }
  const existing = await pool.query(`
    SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname = 'public'
  `);
  if (existing.rowCount !== 0) throw new Error('Refusing initial migration: public schema is not empty');

  await migrate(drizzle(pool), { migrationsFolder: './drizzle' });
  const tables = await pool.query(`
    SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname = 'public' ORDER BY tablename
  `);
  const actual = tables.rows.map((row) => row.tablename).join(',');
  if (actual !== 'account,session,user,user_count,verification') {
    throw new Error('Migration completed but the expected tables were not found');
  }
  console.log('RDS migration passed: verified TLS and all five expected tables');
} finally {
  await pool.end();
}
