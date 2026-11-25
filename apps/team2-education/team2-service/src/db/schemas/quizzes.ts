import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const QuizzesTable = sqliteTable('quizzes', {
  id: text('id').primaryKey(),
  teacherId: text('teacher_id').notNull(),
  label: text('label').notNull(),
  title: text('title').notNull(),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});

export type QuizSelect = typeof QuizzesTable.$inferSelect;
export type QuizInsert = typeof QuizzesTable.$inferInsert;
