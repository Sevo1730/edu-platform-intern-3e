import { nanoid } from 'nanoid';
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm/relations';
import { authorTable } from './author.schema';

export const bookTable = sqliteTable('books', {
  id: text('id')
    .$defaultFn(() => nanoid())
    .primaryKey()
    .notNull(),
  title: text('title').notNull(),
  authorId: text('author_id').notNull(),
});

export const bookTableRelations = relations(bookTable, ({ one }) => ({
  author: one(authorTable, {
    fields: [bookTable.authorId],
    references: [authorTable.id],
  }),
}));
