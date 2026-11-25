import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const ProfileViewsTable = sqliteTable('profile_views', {
  id: text('id').primaryKey(),
  teacherId: text('teacher_id').notNull(),
  viewedAt: integer('viewed_at').notNull().default(sql`(unixepoch())`),
});

export type ProfileViewSelect = typeof ProfileViewsTable.$inferSelect;
export type ProfileViewInsert = typeof ProfileViewsTable.$inferInsert;
