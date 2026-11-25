import { nanoid } from 'nanoid';
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const authorTable = sqliteTable('authors', {
  id: text('id')
    .$defaultFn(() => nanoid())
    .primaryKey()
    .notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
});
