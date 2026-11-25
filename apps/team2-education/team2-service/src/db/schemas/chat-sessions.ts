import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const ChatSessionsTable = sqliteTable('chat_sessions', {
  id: text('id').primaryKey(),
  teacherId: text('teacher_id').notNull(),
  studentId: text('student_id').notNull(),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});

export type ChatSessionSelect = typeof ChatSessionsTable.$inferSelect;
export type ChatSessionInsert = typeof ChatSessionsTable.$inferInsert;
