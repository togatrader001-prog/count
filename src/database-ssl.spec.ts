import { describe, expect, it } from 'vitest';
import { databaseSsl } from './database-ssl.js';

describe('database TLS configuration', () => {
  it('permits the existing unencrypted localhost setup', () => {
    expect(databaseSsl({ PGHOST: 'localhost' })).toBe(false);
  });

  it('requires a CA certificate for a remote database', () => {
    expect(() => databaseSsl({ PGHOST: 'db.example.test' })).toThrow('CA certificate');
  });

  it('uses a CA certificate to verify a remote database', () => {
    const ssl = databaseSsl({ PGHOST: 'db.example.test', COUNT_PG_CA_FILE: 'ca.pem' }, () => 'trusted CA');
    expect(ssl).toEqual({ ca: 'trusted CA', rejectUnauthorized: true });
  });
});
