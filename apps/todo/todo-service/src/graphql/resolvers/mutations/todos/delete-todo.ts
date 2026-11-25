import { DB } from '@db/drizzle';
import { TodosTable } from '@db/schemas/todos';
import type { MutationDeleteTodoArgs } from '@generated';
import { eq } from 'drizzle-orm';

export const deleteTodo = async (
  _: unknown,
  { id }: MutationDeleteTodoArgs,
) => {
  const res = await DB.delete(TodosTable)
    .where(eq(TodosTable.id, id))
    .returning();
  return res.length > 0;
};
