import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const QuizQuestionsTable = sqliteTable('quiz_questions', {
  id: text('id').primaryKey(),
  quizId: text('quiz_id').notNull(),
  question: text('question').notNull(),
  options: text('options').notNull(),
  correctAnswer: text('correct_answer').notNull(),
});

export type QuizQuestionSelect = typeof QuizQuestionsTable.$inferSelect;
export type QuizQuestionInsert = typeof QuizQuestionsTable.$inferInsert;
