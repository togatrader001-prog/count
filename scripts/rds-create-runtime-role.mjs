import { readFileSync } from 'node:fs';
import pg from 'pg';

const { PGHOST, PGDATABASE, PGUSER, COUNT_RDS_EXPECTED_HOST, COUNT_PG_CA_FILE, COUNT_APP_DB_PASSWORD } = process.env;
if (!PGHOST || PGHOST !== COUNT_RDS_EXPECTED_HOST || !PGHOST.endsWith('.us-east-2.rds.amazonaws.com') ||
    PGDATABASE !== 'countdb' || PGUSER !== 'countadmin' || !COUNT_PG_CA_FILE ||
    !COUNT_APP_DB_PASSWORD || COUNT_APP_DB_PASSWORD.length < 32) {
  throw new Error('Refusing role setup: intended RDS target, TLS, or app credential missing');
}

const ca = readFileSync(COUNT_PG_CA_FILE, 'utf8');
if (!ca.trim()) throw new Error('RDS CA bundle is empty');
const ssl = { ca, rejectUnauthorized: true };
const admin = new pg.Pool({ ssl, connectionTimeoutMillis: 30000 });
let runtime;
try {
  const identity = await admin.query(`SELECT current_database() AS database, current_user AS username,
    (SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid()) AS encrypted`);
  if (identity.rows[0].database !== 'countdb' || identity.rows[0].username !== 'countadmin' ||
      identity.rows[0].encrypted !== true) throw new Error('Unexpected database identity or unencrypted connection');

  const client = await admin.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', ['count_app']);
    if (existing.rowCount !== 0) throw new Error('Runtime role already exists; refusing to alter it');
    const create = await client.query("SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', $1::text, $2::text) AS statement", ['count_app', COUNT_APP_DB_PASSWORD]);
    await client.query(create.rows[0].statement);
    await client.query('GRANT CONNECT ON DATABASE countdb TO count_app');
    await client.query('GRANT USAGE ON SCHEMA public TO count_app');
    await client.query('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."user", public.session, public.account, public.verification, public.user_count TO count_app');
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  runtime = new pg.Pool({ user: 'count_app', password: COUNT_APP_DB_PASSWORD, ssl, connectionTimeoutMillis: 30000 });
  const check = await runtime.query(`SELECT current_user AS username,
    (SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid()) AS encrypted,
    (has_table_privilege(current_user, 'public.user_count', 'SELECT') AND
     has_table_privilege(current_user, 'public.user_count', 'INSERT') AND
     has_table_privilege(current_user, 'public.user_count', 'UPDATE') AND
     has_table_privilege(current_user, 'public.user_count', 'DELETE')) AS can_use_counts,
    has_schema_privilege(current_user, 'public', 'CREATE') AS can_create_tables`);
  const row = check.rows[0];
  if (row.username !== 'count_app' || row.encrypted !== true || !row.can_use_counts || row.can_create_tables) {
    throw new Error('Runtime access verification failed');
  }
  console.log('RDS runtime role passed: verified TLS, expected table access, no schema creation privilege');
} finally {
  if (runtime) await runtime.end();
  await admin.end();
}
