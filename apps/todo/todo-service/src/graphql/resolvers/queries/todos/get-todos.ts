import { DB } from '@db/drizzle';
import { TodosTable } from '@db/schemas/todos';

export const todos = async () => DB.select().from(TodosTable).all();
