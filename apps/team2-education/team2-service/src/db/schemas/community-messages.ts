import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const CommunityMessagesTable = sqliteTable('community_messages', {
  id: text('id').primaryKey(),
  teacherId: text('teacher_id').notNull(),
  userId: text('user_id').notNull(),
  text: text('text').notNull(),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});

export type CommunityMessageSelect = typeof CommunityMessagesTable.$inferSelect;
export type CommunityMessageInsert = typeof CommunityMessagesTable.$inferInsert;
