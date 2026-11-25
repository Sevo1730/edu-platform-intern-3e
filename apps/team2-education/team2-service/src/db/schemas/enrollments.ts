import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const EnrollmentsTable = sqliteTable('enrollments', {
  id: text('id').primaryKey(),
  studentId: text('student_id').notNull(),
  teacherId: text('teacher_id').notNull(),
  progress: integer('progress').notNull().default(0),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});

export type EnrollmentSelect = typeof EnrollmentsTable.$inferSelect;
export type EnrollmentInsert = typeof EnrollmentsTable.$inferInsert;
