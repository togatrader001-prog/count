import { defineConfig } from 'drizzle-kit';
import { existsSync } from 'node:fs';
import { databaseSsl } from './src/database-ssl.js';

if (existsSync('.env')) process.loadEnvFile();

export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/auth-schema.ts', './src/count-schema.ts'],
  out: './drizzle',
  dbCredentials: {
    host: process.env.PGHOST!,
    port: Number(process.env.PGPORT),
    database: process.env.PGDATABASE!,
    user: process.env.PGUSER!,
    password: process.env.PGPASSWORD!,
    ssl: databaseSsl(process.env),
  },
});
