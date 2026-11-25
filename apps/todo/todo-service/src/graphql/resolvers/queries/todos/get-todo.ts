import { DB } from '@db/drizzle';
import { TodosTable } from '@db/schemas/todos';
import type { QueryTodoArgs } from '@generated';
import { eq } from 'drizzle-orm';

export const todo = async (_: unknown, { id }: QueryTodoArgs) => {
  const [row] = await DB.select()
    .from(TodosTable)
    .where(eq(TodosTable.id, id))
    .limit(1);
  return row ?? null;
};
