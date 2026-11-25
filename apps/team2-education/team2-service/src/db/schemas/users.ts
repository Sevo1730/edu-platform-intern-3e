import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const UsersTable = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role', { enum: ['student', 'teacher'] }).notNull().default('student'),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});

export type UserSelect = typeof UsersTable.$inferSelect;
export type UserInsert = typeof UsersTable.$inferInsert;
