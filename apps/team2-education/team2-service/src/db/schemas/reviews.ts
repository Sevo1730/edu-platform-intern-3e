import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const ReviewsTable = sqliteTable('reviews', {
  id: text('id').primaryKey(),
  teacherId: text('teacher_id').notNull(),
  studentId: text('student_id').notNull(),
  rating: integer('rating').notNull(),
  text: text('text').notNull(),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});

export type ReviewSelect = typeof ReviewsTable.$inferSelect;
export type ReviewInsert = typeof ReviewsTable.$inferInsert;
