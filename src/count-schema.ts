import { integer, pgTable, text } from 'drizzle-orm/pg-core';
import { user } from './auth-schema.js';

export const userCount = pgTable('user_count', {
  userId: text('user_id').primaryKey().references(() => user.id, { onDelete: 'cascade' }),
  count: integer('count').notNull().default(0),
});
