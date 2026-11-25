import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const QuizAttemptsTable = sqliteTable('quiz_attempts', {
  id: text('id').primaryKey(),
  quizId: text('quiz_id').notNull(),
  studentId: text('student_id').notNull(),
  score: integer('score').notNull(),
  answers: text('answers').notNull(),
  completedAt: integer('completed_at').notNull().default(sql`(unixepoch())`),
});

export type QuizAttemptSelect = typeof QuizAttemptsTable.$inferSelect;
export type QuizAttemptInsert = typeof QuizAttemptsTable.$inferInsert;
