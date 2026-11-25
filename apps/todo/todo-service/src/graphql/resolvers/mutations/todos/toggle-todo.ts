import { DB } from '@db/drizzle';
import { TodosTable } from '@db/schemas/todos';
import type { MutationToggleTodoArgs } from '@generated';
import { eq, sql } from 'drizzle-orm';

export const toggleTodo = async (
  _: unknown,
  { id }: MutationToggleTodoArgs,
) => {
  const [row] = await DB.update(TodosTable)
    .set({ completed: sql<boolean>`NOT ${TodosTable.completed}` })
    .where(eq(TodosTable.id, id))
    .returning();
  return row ?? null;
};
