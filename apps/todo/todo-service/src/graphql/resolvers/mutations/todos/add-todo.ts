import { DB } from '@db/drizzle';
import { TodosTable } from '@db/schemas/todos';
import type { MutationAddTodoArgs } from '@generated';

export const addTodo = async (_: unknown, { title, userId }: MutationAddTodoArgs) => {
  const [row] = await DB.insert(TodosTable)
    .values({ id: crypto.randomUUID(), title, userId, completed: false })
    .returning();
  return row;
};
