import { randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import pg from 'pg';

const { PGHOST, PGDATABASE, PGUSER, COUNT_RDS_EXPECTED_HOST, COUNT_PG_CA_FILE } = process.env;
if (!PGHOST || PGHOST !== COUNT_RDS_EXPECTED_HOST || !PGHOST.endsWith('.us-east-2.rds.amazonaws.com') ||
    PGDATABASE !== 'countdb' || PGUSER !== 'count_app' || !COUNT_PG_CA_FILE ||
    process.env.BETTER_AUTH_URL !== 'http://localhost:3000') {
  throw new Error('Refusing smoke test: expected private RDS or test origin not configured');
}

const ca = readFileSync(COUNT_PG_CA_FILE, 'utf8');
const pool = new pg.Pool({ ssl: { ca, rejectUnauthorized: true }, connectionTimeoutMillis: 30000 });
const emails = [0, 1].map(() => `count-hosted-smoke-${randomUUID()}@example.test`);
let failed = false;
try {
  const identity = await pool.query(`SELECT current_database() AS database, current_user AS username,
    (SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid()) AS encrypted`);
  if (identity.rows[0].database !== 'countdb' || identity.rows[0].username !== 'count_app' || !identity.rows[0].encrypted) {
    throw new Error('Unexpected database identity or unencrypted connection');
  }
  await import('../dist/main.js');
  const base = 'http://localhost:3000';
  const anonymous = await fetch(`${base}/count`, { method: 'POST', headers: { origin: base } });
  if (anonymous.status !== 401) throw new Error('Anonymous count request was not rejected');
  const cookies = [];
  for (const email of emails) {
    const response = await fetch(`${base}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: base },
      body: JSON.stringify({ name: 'Count hosted smoke test', email, password: randomBytes(24).toString('hex') }),
    });
    if (!response.ok) throw new Error(`Sign-up failed with HTTP ${response.status}`);
    const user = (await response.json()).user;
    const cookie = response.headers.getSetCookie().map((value) => value.split(';')[0]).join('; ');
    if (!user?.id || !cookie) throw new Error('Sign-up did not return a user and cookie');
    const found = await pool.query('SELECT id FROM public."user" WHERE email = $1 AND id = $2', [email, user.id]);
    if (found.rowCount !== 1) throw new Error('Sign-up user missing from expected RDS database');
    cookies.push(cookie);
  }
  const increment = async (cookie) => {
    const response = await fetch(`${base}/count`, { method: 'POST', headers: { cookie, origin: base } });
    if (!response.ok) throw new Error(`Count request failed with HTTP ${response.status}`);
    return (await response.json()).count;
  };
  if (await increment(cookies[0]) !== 1 || await increment(cookies[0]) !== 2 ||
      await increment(cookies[1]) !== 1) throw new Error('Counts were not isolated by user');
  console.log('PASS: TLS, sign-up, session, anonymous denial and independent RDS counts');
} catch (error) {
  console.error('Hosted smoke test failed:', error.code || error.message);
  failed = true;
} finally {
  try {
    for (const email of emails) {
      const found = await pool.query('SELECT id FROM public."user" WHERE email = $1', [email]);
      if (found.rowCount > 1) throw new Error('Unexpected duplicate test users');
      if (found.rowCount === 1) {
        const id = found.rows[0].id;
        await pool.query('DELETE FROM public."user" WHERE id = $1 AND email = $2', [id, email]);
        const remaining = await pool.query(`SELECT
          (SELECT count(*) FROM public."user" WHERE id = $1)::int AS users,
          (SELECT count(*) FROM public.session WHERE user_id = $1)::int AS sessions,
          (SELECT count(*) FROM public.account WHERE user_id = $1)::int AS accounts,
          (SELECT count(*) FROM public.user_count WHERE user_id = $1)::int AS counts`, [id]);
        if (Object.values(remaining.rows[0]).some((value) => value !== 0)) throw new Error('Test records remain');
      }
    }
    console.log('PASS: hosted test users and related records removed');
  } catch (error) {
    console.error('Hosted smoke cleanup failed:', error.code || error.message);
    failed = true;
  }
  await pool.end();
  process.exit(failed ? 1 : 0);
}
