import { nanoid } from 'nanoid';
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => nanoid()),
  firstName: text('first_name').notNull(),
  email: text('email').notNull().unique(),
});
