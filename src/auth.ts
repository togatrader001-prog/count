import { betterAuth } from 'better-auth';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { db } from './database.js';
import * as schema from './auth-schema.js';

// export const auth = betterAuth({ //this is the same version as below, just harder to read
//   database: drizzleAdapter(db, {
//     provider: 'pg',
//   }),
//   emailAndPassword: {
//     enabled: true,
//   },
// });


const adapter = drizzleAdapter(db, { provider: 'pg', schema });

const settings = {
  database: adapter,
  emailAndPassword: { enabled: true },
  trustedOrigins: process.env.NODE_ENV === 'production' ? [] : ['http://localhost:5173'],
};

export const auth = betterAuth(settings);
