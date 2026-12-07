import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { databaseSsl } from './database-ssl.js';

const pool = new Pool({ ssl: databaseSsl(process.env) });

export const db = drizzle(pool);
