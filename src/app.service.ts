import { Injectable } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { db } from './database.js';
import { userCount } from './count-schema.js';

@Injectable()
export class AppService {
  async getCount(userId: string): Promise<{ count: number }> {
  const rows = await db
    .select({ count: userCount.count })
    .from(userCount)
    .where(eq(userCount.userId, userId));

  return { count: rows[0]?.count ?? 0 };
}
  async increment(userId: string): Promise<{ count: number }> {
    const [result] = await db.insert(userCount)
      .values({ userId, count: 1 })
      .onConflictDoUpdate({
        target: userCount.userId,
        set: { count: sql`${userCount.count} + 1` },
      })
      .returning({ count: userCount.count });
    return result;
  }
}
