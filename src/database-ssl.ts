import { readFileSync } from 'node:fs';

type DatabaseEnvironment = { PGHOST?: string; COUNT_PG_CA_FILE?: string };

export function databaseSsl(
  env: DatabaseEnvironment,
  readCertificate: (path: string) => string = (path) => readFileSync(path, 'utf8'),
): false | { ca: string; rejectUnauthorized: true } {
  if (env.COUNT_PG_CA_FILE) {
    const ca = readCertificate(env.COUNT_PG_CA_FILE);
    if (!ca.trim()) throw new Error('Database CA certificate is empty');
    return { ca, rejectUnauthorized: true };
  }

  const host = env.PGHOST || 'localhost';
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return false;
  throw new Error('A database CA certificate is required for remote PostgreSQL');
}
