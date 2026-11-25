import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const TeachersTable = sqliteTable('teachers', {
  id: text('id').primaryKey(),
  subject: text('subject').notNull(),
  bio: text('bio').notNull(),
  color: text('color').notNull().default('#6366F1'),
  aiTopic: text('ai_topic'),
  aiScope: text('ai_scope'),
  aiApproach: text('ai_approach'),
  aiTarget: text('ai_target'),
  aiPrerequisites: text('ai_prerequisites'),
  profileImage: text('profile_image'),
});

export type TeacherSelect = typeof TeachersTable.$inferSelect;
export type TeacherInsert = typeof TeachersTable.$inferInsert;
